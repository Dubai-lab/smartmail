import { useState, useEffect } from 'react';
import { adminService, type User as AdminUser } from '../../services/admin';
import { plansService, type Plan } from '../../services/plans';
import '../../styles/admin.css';

interface User extends AdminUser {
  planName?: string;
  status: 'Active' | 'Suspended';
}

export default function ManageUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editUser, setEditUser] = useState<User | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        const [usersData, plansData] = await Promise.all([
          adminService.getUsers(),
          plansService.getAll(),
        ]);

        // Transform users data to include plan names and status
        const transformedUsers: User[] = usersData.map((user) => ({
          ...user,
          planName: user.plan?.name || 'Free',
          status: user.isVerified ? 'Active' : 'Suspended', // Simplified status mapping
        }));

        setUsers(transformedUsers);
        setPlans(plansData);
      } catch (err) {
        console.error('Failed to fetch users:', err);
        setError('Failed to load users');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleStatusToggle = async (id: string) => {
    try {
      setUpdating(id);
      const user = users.find((u) => u.id === id);
      if (!user) return;

      if (user.status === 'Active') {
        await adminService.suspendUser(id);
      } else {
        await adminService.activateUser(id);
      }

      // Update local state
      setUsers(
        users.map((u) =>
          u.id === id
            ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' }
            : u
        )
      );
    } catch (err) {
      console.error('Failed to update user status:', err);
      alert('Failed to update user status');
    } finally {
      setUpdating(null);
    }
  };

  const handleEdit = (user: User) => {
    setEditUser(user);
  };

  const handlePlanChange = async (id: string, planId: string) => {
    try {
      setUpdating(id);
      await adminService.changeUserPlan(id, planId);

      // Update local state
      const plan = plans.find((p) => p.id === planId);
      setUsers(
        users.map((u) =>
          u.id === id
            ? { ...u, plan: plan ? { id: plan.id, name: plan.name, type: plan.type } : u.plan, planName: plan?.name || u.planName }
            : u
        )
      );
    } catch (err) {
      console.error('Failed to change user plan:', err);
      alert('Failed to change user plan');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <h2>Manage Users</h2>
        <div className="loading">Loading users...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page">
        <h2>Manage Users</h2>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Manage Users</h2>
        <input
          type="text"
          placeholder="Search user..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Plan</th>
            <th>Role</th>
            <th>Status</th>
            <th>Joined</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.planName || 'Free'}</td>
              <td>{user.role}</td>
              <td>
                <span
                  className={`status-badge ${
                    user.status === 'Active' ? 'active' : 'suspended'
                  }`}
                >
                  {user.status}
                </span>
              </td>
              <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              <td className="actions-cell">
                <button
                  className="btn-outline small"
                  onClick={() => handleEdit(user)}
                >
                  Edit
                </button>
                <select
                  className="btn-outline small"
                  value={user.plan?.id || ''}
                  onChange={(e) => handlePlanChange(user.id, e.target.value)}
                  disabled={updating === user.id}
                >
                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
                <button
                  className={`${
                    user.status === 'Active' ? 'btn-danger' : 'btn small'
                  }`}
                  onClick={() => handleStatusToggle(user.id)}
                  disabled={updating === user.id}
                >
                  {updating === user.id ? '...' : user.status === 'Active' ? 'Suspend' : 'Activate'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editUser && (
        <EditUserModal
          user={editUser}
          onClose={() => setEditUser(null)}
          onSave={async (updated) => {
            try {
              await adminService.updateUser(updated.id, {
                name: updated.name,
                email: updated.email,
                role: updated.role,
              });
              setUsers(users.map((u) => (u.id === updated.id ? updated : u)));
              setEditUser(null);
            } catch (err) {
              console.error('Failed to update user:', err);
              alert('Failed to update user');
            }
          }}
        />
      )}
    </div>
  );
}

/* ---------------- MODAL COMPONENT ---------------- */

interface EditUserModalProps {
  user: User;
  onClose: () => void;
  onSave: (user: User) => void;
}

function EditUserModal({ user, onClose, onSave }: EditUserModalProps) {
  const [form, setForm] = useState(user);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Edit User</h3>

        <div className="modal-content">
          <label>
            Name:
            <input type="text" name="name" value={form.name} onChange={handleChange} />
          </label>
          <label>
            Email:
            <input type="email" name="email" value={form.email} onChange={handleChange} />
          </label>
        </div>

        <div className="modal-actions">
          <button className="btn small" onClick={() => onSave(form)}>
            Save
          </button>
          <button className="btn-outline small" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
