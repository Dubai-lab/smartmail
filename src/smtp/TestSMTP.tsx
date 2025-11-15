import { useState, useEffect } from 'react';
import { smtpService, type SMTPConfig } from '../services/smtp';

export default function TestSMTP({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [configs, setConfigs] = useState<SMTPConfig[]>([]);
  const [selectedConfigId, setSelectedConfigId] = useState<string>('');
  const [testEmail, setTestEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadConfigs();
    }
  }, [isOpen]);

  const loadConfigs = async () => {
    try {
      const data = await smtpService.getAll();
      setConfigs(data);
      if (data.length > 0) {
        setSelectedConfigId(data[0].id);
      }
    } catch (err) {
      console.error('Error loading SMTP configs:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConfigId || !testEmail) return;

    try {
      setLoading(true);
      setTestResult(null);
      const result = await smtpService.testConnection(selectedConfigId, testEmail);
      setTestResult(result);
    } catch (err) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Test failed';
      setTestResult({ success: false, message: errorMessage });
      console.error('Error testing SMTP config:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="smtp-modal">
      <div className="smtp-modal-content">
        <h3>Test SMTP Configuration</h3>
        <form className="smtp-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Configuration</label>
            <select
              value={selectedConfigId}
              onChange={(e) => setSelectedConfigId(e.target.value)}
              required
            >
              {configs.map((config) => (
                <option key={config.id} value={config.id}>
                  {config.name} ({config.email})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Test Email</label>
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="recipient@example.com"
              required
            />
          </div>

          {testResult && (
            <div className={`test-result ${testResult.success ? 'success' : 'error'}`}>
              <p>{testResult.message}</p>
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn small" disabled={loading}>
              {loading ? 'Testing...' : 'Send Test'}
            </button>
            <button
              type="button"
              className="btn-outline small"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
