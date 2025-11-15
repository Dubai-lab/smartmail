import { useState } from 'react';
import { type APIKey } from '../services/apikeys';

interface APIKeysListProps {
  apiKeys: APIKey[];
  loading: boolean;
  error: string | null;
  onKeyDeleted: (id: string) => void;
}

export default function APIKeysList({ apiKeys, loading, error, onKeyDeleted }: APIKeysListProps) {
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});

  const toggleView = (id: string) => {
    setShowKey((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    alert('API Key copied to clipboard');
  };

  const deleteKey = async (id: string) => {
    if (window.confirm('Delete this API key?')) {
      try {
        // Import the service here to avoid circular dependency
        const { apiKeysService } = await import('../services/apikeys');
        await apiKeysService.delete(id);
        onKeyDeleted(id);
      } catch (err) {
        alert('Failed to delete API key');
        console.error('Error deleting API key:', err);
      }
    }
  };

  if (loading) {
    return <div className="apikeys-list"><p>Loading API keys...</p></div>;
  }

  if (error) {
    return <div className="apikeys-list"><p className="error-text">{error}</p></div>;
  }

  return (
    <div className="apikeys-list">
      {apiKeys.length === 0 ? (
        <p className="empty-text">No API keys generated yet.</p>
      ) : (
        <table className="apikeys-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>SMTP</th>
              <th>Key</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {apiKeys.map((api) => (
              <tr key={api.id}>
                <td>{api.name}</td>
                <td>{api.smtp?.name || 'N/A'}</td>
                <td>
                  {showKey[api.id]
                    ? api.key
                    : `${api.key.slice(0, 6)}•••••••••••`}
                </td>
                <td>
                  <span
                    className={`status-badge ${
                      api.isActive ? 'active' : 'inactive'
                    }`}
                  >
                    {api.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>{new Date(api.createdAt).toLocaleDateString()}</td>
                <td>
                  <button
                    className="btn-outline small"
                    onClick={() => toggleView(api.id)}
                  >
                    {showKey[api.id] ? 'Hide' : 'View'}
                  </button>
                  <button
                    className="btn-outline small"
                    onClick={() => copyKey(api.key)}
                  >
                    Copy
                  </button>
                  <button
                    className="btn-outline small danger"
                    onClick={() => deleteKey(api.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
