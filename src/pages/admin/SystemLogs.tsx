import { useEffect, useState } from 'react';
import '../../styles/admin.css';
import { adminService, type SystemLog } from '../../services/admin';

// UI type separate from API type to avoid type conflicts
interface LogUI {
  id: string;
  type: SystemLog['type'];
  action: string;
  details: string;
  createdAt: string;
  date?: string;
  user?: string; // normalized to email for display
}

type LogType = 'ALL' | 'API' | 'SMTP' | 'SYSTEM' | 'SECURITY';

export default function SystemLogs() {
  const [activeType, setActiveType] = useState<LogType>('ALL');
  const [selectedLog, setSelectedLog] = useState<LogUI | null>(null);
  const [logs, setLogs] = useState<LogUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await adminService.getLogs();
        // normalize for UI
        const normalized: LogUI[] = data.map((l) => ({
          id: l.id,
          type: l.type,
          action: l.action,
          details: l.details,
          createdAt: l.createdAt,
          user: l.user?.email,
          date: new Date(l.createdAt).toLocaleString(),
        }));
        setLogs(normalized);
      } catch (e) {
        console.error('Failed to load logs:', e);
        setError('Failed to load logs from backend');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredLogs =
    activeType === 'ALL' ? logs : logs.filter((log) => log.type === activeType);

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-page-header">
          <h2>System Logs</h2>
        </div>
        <div className="loading">Loading logs...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page">
        <div className="admin-page-header">
          <h2>System Logs</h2>
        </div>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>System Logs</h2>

        <div className="log-tabs">
          {(['ALL', 'API', 'SMTP', 'SYSTEM', 'SECURITY'] as const).map((type) => (
            <button
              key={type}
              className={`tab-btn ${activeType === type ? 'active' : ''}`}
              onClick={() => setActiveType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="logs-table">
        {filteredLogs.map((log) => (
          <div
            key={log.id}
            className="log-row"
            onClick={() => setSelectedLog(log)}
          >
            <div className="log-type">{log.type}</div>
            <div className="log-info">
              <p className="log-action">{log.action}</p>
              <p className="log-details">{log.details}</p>
            </div>
            <div className="log-meta">
              <p className="log-user">{log.user || 'System'}</p>
              <p className="log-date">{log.date}</p>
            </div>
          </div>
        ))}
      </div>

      {selectedLog && (
        <LogModal log={selectedLog} onClose={() => setSelectedLog(null)} />
      )}
    </div>
  );
}

/* ---------------- MODAL COMPONENT ---------------- */

interface LogModalProps {
  log: LogUI;
  onClose: () => void;
}

function LogModal({ log, onClose }: LogModalProps) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Log Details</h3>
        <div className="modal-content">
          <p><strong>Type:</strong> {log.type}</p>
          <p><strong>Action:</strong> {log.action}</p>
          <p><strong>User:</strong> {log.user || 'System'}</p>
          <p><strong>Date:</strong> {log.date}</p>
          <p><strong>Details:</strong></p>
          <div className="log-detail-box">{log.details}</div>
        </div>
        <div className="modal-actions">
          <button className="btn-outline small" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
