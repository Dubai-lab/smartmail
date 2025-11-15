import { useEffect, useState } from 'react';
import { adminService } from '../../services/admin';
import { plansService } from '../../services/plans';
import '../../styles/admin.css';

interface DashboardStat { label: string; value: number | string }

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStat[]>([]);
  const [recentLogs, setRecentLogs] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');

        const [users, logs, plans] = await Promise.all([
          adminService.getUsers(),
          adminService.getLogs(),
          plansService.getAll(),
        ]);

        const totalUsers = users.length;
        const totalPlans = plans.length;

        // Placeholders for metrics that depend on disabled endpoints
        const emailsSent = 0;
        const apiKeysGenerated = 0;

        setStats([
          { label: 'Total Users', value: totalUsers },
          { label: 'Active Plans', value: totalPlans },
          { label: 'Emails Sent', value: emailsSent.toLocaleString() },
          { label: 'API Keys Generated', value: apiKeysGenerated },
        ]);

        setRecentLogs(logs.slice(0, 5));
      } catch (e) {
        console.error(e);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-page-header"><h2>Dashboard Overview</h2></div>
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page">
        <div className="admin-page-header"><h2>Dashboard Overview</h2></div>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Dashboard Overview</h2>
      </div>

      <div className="stats-grid large">
        {stats.map((s) => (
          <div className="stat-card admin" key={s.label}>
            <h3>{s.label}</h3>
            <p>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="admin-activity">
        <div className="chart-card">
          <h3>System Activity (Last 7 Days)</h3>
          <div className="chart-placeholder">
            <p>📈 Chart Placeholder (Integrate Recharts later)</p>
          </div>
        </div>

        <div className="logs-card">
          <h3>Recent Logs</h3>
          <ul>
            {recentLogs.map((log: unknown) => {
              const l = log as { id: string; type: string; action: string; details: string; date: string };
              return (
                <li key={l.id}>
                  <strong>{l.type}</strong> - {l.action}
                  <br />
                  <span>{l.details}</span>
                  <small>{l.date}</small>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
