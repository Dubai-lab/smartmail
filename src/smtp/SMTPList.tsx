import { useState } from 'react';
import { type SMTPConfig } from '../services/smtp';
import EditSMTP from './EditSMTP';

interface SMTPListProps {
  configs: SMTPConfig[];
  loading: boolean;
  error: string | null;
  onConfigUpdated: () => void;
  onConfigDeleted: (id: string) => void;
}

export default function SMTPList({ configs, loading, error, onConfigUpdated, onConfigDeleted }: SMTPListProps) {
  const [selectedConfig, setSelectedConfig] = useState<SMTPConfig | null>(null);
  const [showEdit, setShowEdit] = useState(false);

  const handleEdit = (config: SMTPConfig) => {
    setSelectedConfig(config);
    setShowEdit(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this configuration?')) {
      try {
        // Import the service here to avoid circular dependency
        const { smtpService } = await import('../services/smtp');
        await smtpService.delete(id);
        onConfigDeleted(id);
      } catch (err) {
        alert('Failed to delete SMTP configuration');
        console.error('Error deleting SMTP config:', err);
      }
    }
  };

  const handleConfigUpdated = () => {
    onConfigUpdated();
    setShowEdit(false);
  };

  if (loading) {
    return <div className="smtp-list"><p>Loading SMTP configurations...</p></div>;
  }

  if (error) {
    return <div className="smtp-list"><p className="error-text">{error}</p></div>;
  }

  return (
    <div className="smtp-list">
      {configs.length === 0 ? (
        <p className="empty-text">No SMTP configurations yet.</p>
      ) : (
        <table className="smtp-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Host</th>
              <th>Port</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {configs.map((smtp) => (
              <tr key={smtp.id}>
                <td>{smtp.name}</td>
                <td>{smtp.host}</td>
                <td>{smtp.port}</td>
                <td>{smtp.email}</td>
                <td>
                  <button
                    className="btn-outline small"
                    onClick={() => handleEdit(smtp)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn-outline small danger"
                    onClick={() => handleDelete(smtp.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Edit Modal */}
      <EditSMTP
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        existingConfig={selectedConfig}
        onConfigUpdated={handleConfigUpdated}
      />
    </div>
  );
}
