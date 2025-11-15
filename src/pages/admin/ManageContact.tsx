import { useState, useEffect } from 'react';
import {
  getAllContacts,
  getContactsByStatus,
  replyToContact,
  markAsResolved,
  deleteContact,
  type ContactResponse,
} from '../../services/contacts';
import '../../styles/admin.css';

export default function ManageContact() {
  const [contacts, setContacts] = useState<ContactResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [viewContact, setViewContact] = useState<ContactResponse | null>(null);
  const [replyContact, setReplyContact] = useState<ContactResponse | null>(null);
  const [replyText, setReplyText] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchContacts();
  }, [statusFilter]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      setError('');
      let data: ContactResponse[];
      if (statusFilter === 'ALL') {
        data = await getAllContacts();
      } else {
        data = await getContactsByStatus(statusFilter);
      }
      setContacts(data);
    } catch (err) {
      console.error('Failed to fetch contacts:', err);
      setError('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.subject && c.subject.toLowerCase().includes(search.toLowerCase())) ||
      c.message.toLowerCase().includes(search.toLowerCase())
  );

  const handleReply = async () => {
    if (!replyContact || !replyText.trim()) return;
    try {
      setUpdating(replyContact.id);
      await replyToContact(replyContact.id, replyText);
      setContacts(
        contacts.map((c) =>
          c.id === replyContact.id ? { ...c, status: 'REPLIED', reply: replyText } : c
        )
      );
      setReplyContact(null);
      setReplyText('');
    } catch (err) {
      console.error('Failed to reply:', err);
      alert('Failed to reply to contact');
    } finally {
      setUpdating(null);
    }
  };

  const handleResolve = async (id: string) => {
    try {
      setUpdating(id);
      await markAsResolved(id);
      setContacts(
        contacts.map((c) =>
          c.id === id ? { ...c, status: 'RESOLVED' } : c
        )
      );
    } catch (err) {
      console.error('Failed to resolve:', err);
      alert('Failed to resolve contact');
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    try {
      setUpdating(id);
      await deleteContact(id);
      setContacts(contacts.filter((c) => c.id !== id));
    } catch (err) {
      console.error('Failed to delete:', err);
      alert('Failed to delete contact');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <h2>Manage Contacts</h2>
        <div className="loading">Loading contacts...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page">
        <h2>Manage Contacts</h2>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Manage Contacts</h2>
        <div className="filters">
          <input
            type="text"
            placeholder="Search contacts..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="REPLIED">Replied</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Subject</th>
            <th>Message</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredContacts.map((contact) => (
            <tr key={contact.id}>
              <td>{contact.name}</td>
              <td>{contact.email}</td>
              <td>{contact.subject || '-'}</td>
              <td>{contact.message.length > 50 ? `${contact.message.substring(0, 50)}...` : contact.message}</td>
              <td>
                <span
                  className={`status-badge ${
                    contact.status === 'PENDING' ? 'pending' :
                    contact.status === 'REPLIED' ? 'replied' : 'resolved'
                  }`}
                >
                  {contact.status}
                </span>
              </td>
              <td>{new Date(contact.createdAt).toLocaleDateString()}</td>
              <td className="actions-cell">
                <button
                  className="btn-outline small"
                  onClick={() => setViewContact(contact)}
                >
                  View
                </button>
                {contact.status !== 'RESOLVED' && (
                  <>
                    <button
                      className="btn small"
                      onClick={() => setReplyContact(contact)}
                      disabled={updating === contact.id}
                    >
                      Reply
                    </button>
                    <button
                      className="btn-outline small"
                      onClick={() => handleResolve(contact.id)}
                      disabled={updating === contact.id}
                    >
                      Resolve
                    </button>
                  </>
                )}
                <button
                  className="btn-danger small"
                  onClick={() => handleDelete(contact.id)}
                  disabled={updating === contact.id}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {viewContact && (
        <ViewContactModal
          contact={viewContact}
          onClose={() => setViewContact(null)}
        />
      )}

      {replyContact && (
        <ReplyContactModal
          contact={replyContact}
          replyText={replyText}
          setReplyText={setReplyText}
          onReply={handleReply}
          onClose={() => {
            setReplyContact(null);
            setReplyText('');
          }}
          updating={updating === replyContact.id}
        />
      )}
    </div>
  );
}

/* ---------------- MODAL COMPONENTS ---------------- */

interface ViewContactModalProps {
  contact: ContactResponse;
  onClose: () => void;
}

function ViewContactModal({ contact, onClose }: ViewContactModalProps) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Contact Details</h3>
        <div className="modal-content">
          <p><strong>Name:</strong> {contact.name}</p>
          <p><strong>Email:</strong> {contact.email}</p>
          <p><strong>Subject:</strong> {contact.subject || 'N/A'}</p>
          <p><strong>Message:</strong></p>
          <div className="message-content">{contact.message}</div>
          {contact.reply && (
            <>
              <p><strong>Reply:</strong></p>
              <div className="message-content">{contact.reply}</div>
            </>
          )}
          <p><strong>Status:</strong> {contact.status}</p>
          <p><strong>Created:</strong> {new Date(contact.createdAt).toLocaleString()}</p>
        </div>
        <div className="modal-actions">
          <button className="btn-outline small" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface ReplyContactModalProps {
  contact: ContactResponse;
  replyText: string;
  setReplyText: (text: string) => void;
  onReply: () => void;
  onClose: () => void;
  updating: boolean;
}

function ReplyContactModal({
  contact,
  replyText,
  setReplyText,
  onReply,
  onClose,
  updating,
}: ReplyContactModalProps) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Reply to {contact.name}</h3>
        <div className="modal-content">
          <p><strong>Original Message:</strong></p>
          <div className="message-content">{contact.message}</div>
          <label>
            Your Reply:
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              rows={5}
              placeholder="Enter your reply..."
            />
          </label>
        </div>
        <div className="modal-actions">
          <button className="btn small" onClick={onReply} disabled={updating || !replyText.trim()}>
            {updating ? 'Sending...' : 'Send Reply'}
          </button>
          <button className="btn-outline small" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
