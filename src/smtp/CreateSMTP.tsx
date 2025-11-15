import { useState } from 'react';
import { smtpService } from '../services/smtp';
import '../styles/smtp.css';

export default function CreateSMTP({
  isOpen,
  onClose,
  onConfigCreated,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfigCreated: () => void;
}) {
  const [formData, setFormData] = useState({
    name: '',
    host: '',
    port: 587,
    email: '',
    appPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);
      await smtpService.create(formData);
      onConfigCreated();
      setFormData({
        name: '',
        host: '',
        port: 587,
        email: '',
        appPassword: '',
      });
    } catch (err) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create SMTP configuration';
      setError(errorMessage);
      console.error('Error creating SMTP config:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'port' ? parseInt(value) || 587 : value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="smtp-modal">
      <div className="smtp-modal-content">
        <h3>New SMTP Configuration</h3>

        {error && <div className="error-message">{error}</div>}

        <form className="smtp-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Configuration Name"
              required
            />
          </div>

          <div className="form-group">
            <label>SMTP Host</label>
            <input
              type="text"
              name="host"
              value={formData.host}
              onChange={handleChange}
              placeholder="smtp.gmail.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Port</label>
            <input
              type="number"
              name="port"
              value={formData.port}
              onChange={handleChange}
              min="1"
              max="65535"
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="youremail@gmail.com"
              required
            />
          </div>

          <div className="form-group">
            <label>App Password</label>
            <input
              type="password"
              name="appPassword"
              value={formData.appPassword}
              onChange={handleChange}
              placeholder="App Password"
              required
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn small" disabled={loading}>
              {loading ? 'Creating...' : 'Save'}
            </button>
            <button
              type="button"
              className="btn-outline small"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
