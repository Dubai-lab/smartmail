import { useState, useEffect } from 'react';
import { apiKeysService } from '../services/apikeys';
import { smtpService, type SMTPConfig } from '../services/smtp';

export default function CreateAPIKey({
  isOpen,
  onClose,
  onKeyCreated,
}: {
  isOpen: boolean;
  onClose: () => void;
  onKeyCreated: () => void;
}) {
  const [formData, setFormData] = useState({
    name: '',
    smtpId: '',
  });
  const [smtpConfigs, setSmtpConfigs] = useState<SMTPConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadSmtpConfigs();
    }
  }, [isOpen]);

  const loadSmtpConfigs = async () => {
    try {
      const configs = await smtpService.getAll();
      setSmtpConfigs(configs);
    } catch (err) {
      console.error('Error loading SMTP configs:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);
      await apiKeysService.create(formData);
      onKeyCreated();
      setFormData({ name: '', smtpId: '' });
    } catch (err) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create API key';
      setError(errorMessage);
      console.error('Error creating API key:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="apikeys-modal">
      <div className="apikeys-modal-content">
        <h3>Generate New API Key</h3>
        {error && <div className="error-message">{error}</div>}
        <form className="apikeys-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>API Key Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. OTP Service"
              required
            />
          </div>

          <div className="form-group">
            <label>SMTP Configuration</label>
            <select
              name="smtpId"
              value={formData.smtpId}
              onChange={handleChange}
              required
            >
              <option value="">Select SMTP</option>
              {smtpConfigs.map((config) => (
                <option key={config.id} value={config.id}>
                  {config.name} ({config.email})
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn small" disabled={loading}>
              {loading ? 'Generating...' : 'Generate'}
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
