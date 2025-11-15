import { useState, useEffect } from 'react';
import { adminService } from '../../services/admin';
import { paymentsService } from '../../services/payments';
import { plansService } from '../../services/plans';

interface AdminStats {
  totalUsers: number;
  activeSMTPConfigs: number;
  emailsSent: number;
  systemLogs: number;
  totalRevenue: number;
  totalPlans: number;
}

export default function AdminHome() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeSMTPConfigs: 0,
    emailsSent: 0,
    systemLogs: 0,
    totalRevenue: 0,
    totalPlans: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError('');

        // Fetch users count
        const users = await adminService.getUsers();
        const totalUsers = users.length;

        // Fetch logs count
        const logs = await adminService.getLogs();
        const systemLogs = logs.length;

        // Fetch payments for revenue calculation
        const payments = await paymentsService.getAllPayments();
        const totalRevenue = payments
          .filter(p => p.status === 'SUCCESS')
          .reduce((sum, p) => sum + p.amount, 0);

        // For now, use placeholder values for SMTP configs and emails sent
        // These would need backend endpoints to get real data
        const activeSMTPConfigs = 0; // TODO: Add backend endpoint
        const emailsSent = 0; // TODO: Add backend endpoint

        // Fetch plans count
        const plans = await plansService.getAll();
        const totalPlans = plans.length;

        setStats({
          totalUsers,
          activeSMTPConfigs,
          emailsSent,
          systemLogs,
          totalRevenue,
          totalPlans,
        });
      } catch (err) {
        console.error('Failed to fetch admin stats:', err);
        setError('Failed to load admin statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="admin-home">
        <h2>Admin Overview</h2>
        <div className="loading">Loading statistics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-home">
        <h2>Admin Overview</h2>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-home">
      <h2>Admin Overview</h2>
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <h3>Total Users</h3>
          <p>{stats.totalUsers.toLocaleString()}</p>
        </div>
        <div className="admin-stat-card">
          <h3>Active SMTP Configs</h3>
          <p>{stats.activeSMTPConfigs}</p>
        </div>
        <div className="admin-stat-card">
          <h3>Emails Sent</h3>
          <p>{stats.emailsSent.toLocaleString()}</p>
        </div>
        <div className="admin-stat-card">
          <h3>System Logs</h3>
          <p>{stats.systemLogs.toLocaleString()}</p>
        </div>
        <div className="admin-stat-card">
          <h3>Total Revenue</h3>
          <p>${stats.totalRevenue.toFixed(2)}</p>
        </div>
        <div className="admin-stat-card">
          <h3>Total Plans</h3>
          <p>{stats.totalPlans}</p>
        </div>
      </div>

      <div className="admin-charts">
        <div className="chart-card">📈 Monthly Email Stats</div>
        <div className="chart-card">👥 User Growth</div>
      </div>
    </div>
  );
}
