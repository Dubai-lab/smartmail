import { useState } from 'react';
import { smtpService, type SMTPConfig } from '../services/smtp';

export default function EditSMTP({
  isOpen,
  onClose,
  existingConfig,
  onConfigUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  existingConfig: SMTPConfig | null;
  onConfigUpdated: () => void;
}) {
  const [formData, setFormData] = useState({
    name: existingConfig?.name || '',
    host: existingConfig?.host || '',
    port: existingConfig?.port || 587,
    email: existingConfig?.email || '',
    appPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!existingConfig) return;

    try {
      setLoading(true);
      await smtpService.update(existingConfig.id, {
        name: formData.name,
        host: formData.host,
        port: formData.port,
        email: formData.email,
        ...(formData.appPassword && { appPassword: formData.appPassword }),
      });
      onConfigUpdated();
    } catch (err) {
      alert('Failed to update SMTP configuration');
      console.error('Error updating SMTP config:', err);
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

  if (!isOpen || !existingConfig) return null;

  return (
    <div className="smtp-modal">
      <div className="smtp-modal-content">
        <h3>Edit SMTP Configuration</h3>

        <form className="smtp-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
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
              placeholder="Leave empty to keep current password"
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn small" disabled={loading}>
              {loading ? 'Updating...' : 'Update'}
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
