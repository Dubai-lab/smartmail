import { useState, useEffect } from 'react';
import { plansService, type Plan } from '../../services/plans';
import { adminService } from '../../services/admin';
import '../../styles/admin.css';

export default function ManagePlans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        setLoading(true);
        setError('');
        const plansData = await plansService.getAll();
        setPlans(plansData);
      } catch (err) {
        console.error('Failed to fetch plans:', err);
        setError('Failed to load plans');
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const handleDelete = async (id: string) => {
    const plan = plans.find((p) => p.id === id);
    if (plan?.type === 'FREE') return alert('❌ Default Free Plan cannot be deleted!');

    if (confirm('Are you sure you want to delete this plan?')) {
      try {
        await adminService.deletePlan(id);
        setPlans(plans.filter((p) => p.id !== id));
        alert('Plan deleted successfully');
      } catch (err) {
        console.error('Failed to delete plan:', err);
        alert('Failed to delete plan');
      }
    }
  };

  const handleEdit = (plan: Plan) => {
    setCurrentPlan(plan);
    setEditMode(true);
    setModalOpen(true);
  };

  const handleCreate = () => {
    setCurrentPlan(null);
    setEditMode(false);
    setModalOpen(true);
  };

  const handleSave = async (plan: Plan) => {
    try {
      setSaving(true);
      if (editMode && currentPlan) {
        const updatedPlan = await adminService.updatePlan(currentPlan.id, {
          name: plan.name,
          type: plan.type,
          emailLimit: plan.emailLimit,
          templatesLimit: plan.templatesLimit,
          smtpLimit: plan.smtpLimit,
          price: plan.price,
          // 🆕 Discount Fields
          discountPercent: plan.discountPercent,
          discountStart: plan.discountStart,
          discountEnd: plan.discountEnd,
          isDiscountActive: plan.isDiscountActive,
        });
        setPlans(plans.map((p) => (p.id === currentPlan.id ? updatedPlan : p)));
      } else {
        const newPlan = await adminService.createPlan({
          name: plan.name,
          type: plan.type,
          emailLimit: plan.emailLimit,
          templatesLimit: plan.templatesLimit,
          smtpLimit: plan.smtpLimit,
          price: plan.price,
          // 🆕 Discount Fields
          discountPercent: plan.discountPercent,
          discountStart: plan.discountStart,
          discountEnd: plan.discountEnd,
          isDiscountActive: plan.isDiscountActive,
        });
        setPlans([...plans, newPlan]);
      }
      setModalOpen(false);
      setCurrentPlan(null);
      alert('Plan saved successfully');
    } catch (err) {
      console.error('Failed to save plan:', err);
      alert('Failed to save plan');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <h2>Manage Plans</h2>
        <div className="loading">Loading plans...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page">
        <h2>Manage Plans</h2>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Manage Plans</h2>
        <button className="btn small" onClick={handleCreate}>
          + Create Plan
        </button>
      </div>

      <div className="plans-grid">
        {plans.map((plan) => (
          <div key={plan.id} className="plan-card">
            <h3>{plan.name}</h3>
            <p className="plan-type">{plan.type}</p>
            <ul>
              <li>📧 {plan.emailLimit.toLocaleString()} emails/month</li>
              <li>🧩 {plan.templatesLimit} templates</li>
              <li>🔐 {plan.smtpLimit} SMTP configs</li>
            </ul>
            <p className="plan-price">
              {plan.price === 0 ? 'Free' : (() => {
                const discountValid = plan.isDiscountActive && plan.discountPercent && plan.discountPercent > 0;
                const discountedPrice = discountValid ? plan.price * (1 - (plan.discountPercent! / 100)) : plan.price;

                return discountValid ? (
                  <>
                    <span style={{ textDecoration: 'line-through', color: '#888' }}>${plan.price.toFixed(2)}</span>{' '}
                    <span style={{ color: '#e74c3c' }}>${discountedPrice.toFixed(2)}</span> / month
                    <br />
                    <small style={{ color: '#e74c3c' }}>({plan.discountPercent!}% off)</small>
                  </>
                ) : (
                  `$${plan.price.toFixed(2)} / month`
                );
              })()}
            </p>

            <div className="plan-actions">
              <button
                className="btn-outline small"
                onClick={() => handleEdit(plan)}
              >
                Edit
              </button>
              {plan.type !== 'FREE' && (
                <button
                  className="btn-outline small danger"
                  onClick={() => handleDelete(plan.id)}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <PlanModal
          plan={currentPlan}
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
          editMode={editMode}
          saving={saving}
        />
      )}
    </div>
  );
}

/* ---------------- Modal Component ---------------- */

interface PlanModalProps {
  plan: Plan | null;
  onSave: (plan: Plan) => void;
  onClose: () => void;
  editMode: boolean;
  saving: boolean;
}

function PlanModal({ plan, onSave, onClose, editMode, saving }: PlanModalProps) {
  const [form, setForm] = useState<Plan>(() => {
    if (plan) {
      return {
        ...plan,
        discountStart: plan.discountStart ? plan.discountStart.slice(0, 16) : undefined,
        discountEnd: plan.discountEnd ? plan.discountEnd.slice(0, 16) : undefined,
      };
    }
    return {
      id: '',
      name: '',
      type: 'PROFESSIONAL' as const,
      emailLimit: 0,
      templatesLimit: 0,
      smtpLimit: 0,
      price: 0,
      // 🆕 Discount Fields
      discountPercent: undefined,
      discountStart: undefined,
      discountEnd: undefined,
      isDiscountActive: false,
      createdAt: '',
      updatedAt: '',
    };
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setForm({ ...form, [name]: (e.target as HTMLInputElement).checked });
    } else if (name === 'price') {
      setForm({ ...form, [name]: parseFloat(value) });
    } else if (name === 'discountPercent') {
      const val = value ? parseInt(value) : undefined;
      setForm((prev) => ({ ...prev, [name]: val, isDiscountActive: val && val > 0 ? true : prev.isDiscountActive }));
    } else if (name === 'discountStart' || name === 'discountEnd') {
      // Convert datetime-local to ISO string by appending seconds and timezone
      setForm({ ...form, [name]: value ? new Date(value).toISOString() : undefined });
    } else {
      setForm({ ...form, [name]: parseInt(value) || value });
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal wide">
        <h3>{editMode ? 'Edit Plan' : 'Create New Plan'}</h3>
        <form className="modal-content" onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
          <div className="form-row">
            <label>
              Plan Name
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Plan Type
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                required
              >
                <option value="FREE">FREE</option>
                <option value="PROFESSIONAL">PROFESSIONAL</option>
                <option value="BUSINESS">BUSINESS</option>
              </select>
            </label>
          </div>

          <div className="form-row">
            <label>
              Email Limit
              <input
                type="number"
                name="emailLimit"
                value={form.emailLimit}
                onChange={handleChange}
                min="0"
                required
              />
            </label>
            <label>
              Templates Limit
              <input
                type="number"
                name="templatesLimit"
                value={form.templatesLimit}
                onChange={handleChange}
                min="0"
                required
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              SMTP Limit
              <input
                type="number"
                name="smtpLimit"
                value={form.smtpLimit}
                onChange={handleChange}
                min="0"
                required
              />
            </label>
            <label>
              Price ($)
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </label>
          </div>

          {/* 🆕 Discount Fields */}
          <div className="form-row">
            <label>
              Discount (%)
              <input
                type="number"
                name="discountPercent"
                value={form.discountPercent || ''}
                onChange={handleChange}
                min="0"
                max="100"
                placeholder="e.g., 20"
              />
            </label>
            <label>
              Discount Active
              <input
                type="checkbox"
                name="isDiscountActive"
                checked={form.isDiscountActive || false}
                onChange={handleChange}
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              Discount Start Date
              <input
                type="datetime-local"
                name="discountStart"
                value={form.discountStart || ''}
                onChange={handleChange}
              />
            </label>
            <label>
              Discount End Date
              <input
                type="datetime-local"
                name="discountEnd"
                value={form.discountEnd || ''}
                onChange={handleChange}
              />
            </label>
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn small" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button type="button" className="btn-outline small" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
