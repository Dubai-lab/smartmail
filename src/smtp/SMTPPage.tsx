import { useState, useEffect } from 'react';
import SMTPList from './SMTPList';
import CreateSMTP from './CreateSMTP';
import TestSMTP from './TestSMTP';
import { smtpService, type SMTPConfig } from '../services/smtp';
import '../styles/smtp.css';

export default function SMTPPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [showTest, setShowTest] = useState(false);
  const [configs, setConfigs] = useState<SMTPConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      setLoading(true);
      const data = await smtpService.getAll();
      setConfigs(data);
      setError(null);
    } catch (err) {
      setError('Failed to load SMTP configurations');
      console.error('Error loading SMTP configs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfigCreated = () => {
    setShowCreate(false);
    loadConfigs(); // Refresh the list after creating a config
  };

  const handleConfigUpdated = () => {
    loadConfigs(); // Refresh the list after updating a config
  };

  const handleConfigDeleted = (id: string) => {
    setConfigs(prev => prev.filter(config => config.id !== id));
  };

  return (
    <div className="smtp-page">
      {/* Header */}
      <div className="smtp-header">
        <div className="header-left">
          <h2>SMTP Configurations</h2>
          <p>Manage and test your mail transport settings securely.</p>
        </div>

        <div className="header-actions">
          <button className="btn small" onClick={() => setShowCreate(true)}>
            + New SMTP
          </button>
          <button className="btn-outline small" onClick={() => setShowTest(true)}>
            Test SMTP
          </button>
        </div>
      </div>

      {/* SMTP List */}
      <SMTPList
        configs={configs}
        loading={loading}
        error={error}
        onConfigUpdated={handleConfigUpdated}
        onConfigDeleted={handleConfigDeleted}
      />

      {/* Modals */}
      <CreateSMTP
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onConfigCreated={handleConfigCreated}
      />
      <TestSMTP isOpen={showTest} onClose={() => setShowTest(false)} />
    </div>
  );
}
