import { useState, useEffect } from 'react';
import APIKeysList from './APIKeysList';
import CreateAPIKey from './CreateAPIKey';
import { apiKeysService, type APIKey } from '../services/apikeys';
import '../styles/apiKeys.css';

export default function APIKeysPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadApiKeys();
  }, []);

  const loadApiKeys = async () => {
    try {
      setLoading(true);
      const data = await apiKeysService.getAll();
      setApiKeys(data);
      setError(null);
    } catch (err) {
      setError('Failed to load API keys');
      console.error('Error loading API keys:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyCreated = () => {
    setShowCreate(false);
    loadApiKeys(); // Refresh the list after creating a key
  };

  const handleKeyDeleted = (id: string) => {
    setApiKeys(prev => prev.filter(key => key.id !== id));
  };

  return (
    <div className="apikeys-page">
      {/* Header */}
      <div className="apikeys-header">
        <div className="header-left">
          <h2>API Keys</h2>
          <p>
            Generate and manage API keys for integrating SmartMail into your applications.
          </p>
        </div>
        <div className="header-actions">
          <button className="btn small" onClick={() => setShowCreate(true)}>
            + Generate Key
          </button>
        </div>
      </div>

      {/* Keys List */}
      <APIKeysList
        apiKeys={apiKeys}
        loading={loading}
        error={error}
        onKeyDeleted={handleKeyDeleted}
      />

      {/* Modal */}
      <CreateAPIKey
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onKeyCreated={handleKeyCreated}
      />
    </div>
  );
}
