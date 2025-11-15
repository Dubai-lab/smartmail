import '../../styles/dashboard.css';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useState, useEffect } from 'react';
import api from '../../services/api';
import { DashboardContext } from '../../contexts/DashboardContext';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function DashboardHome() {
  const { user, refreshUser } = useAuth();
  const [stats, setStats] = useState({
    emailsSent: 0,
    templatesCount: 0,
    smtpCount: 0,
    apiKeys: 0,
    maintenanceMode: false,
    maintenanceMsg: '',
  });
  const [emailActivity, setEmailActivity] = useState([]);


  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        console.log('Dashboard stats response:', response.data);
        setStats({
          emailsSent: response.data.emailsSent || 0,
          templatesCount: response.data.templates || 0,
          smtpCount: response.data.smtp || 0,
          apiKeys: response.data.apiKeys || 0,
          maintenanceMode: response.data.maintenanceMode || false,
          maintenanceMsg: response.data.maintenanceMsg || '',
        });
        setEmailActivity(response.data.emailActivity || []);
        console.log('Email activity data:', response.data.emailActivity);
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
        // Keep default values on error
      }
    };

    if (user) {
      fetchStats();
    }
  }, [user]);

  const refreshStats = async () => {
    try {
      const response = await api.get('/dashboard/stats');
      setStats({
        emailsSent: response.data.emailsSent || 0,
        templatesCount: response.data.templates || 0,
        smtpCount: response.data.smtp || 0,
        apiKeys: response.data.apiKeys || 0,
        maintenanceMode: response.data.maintenanceMode || false,
        maintenanceMsg: response.data.maintenanceMsg || '',
      });
      // Refresh user data to get updated plan info after payment
      await refreshUser();
    } catch (error) {
      console.error('Failed to refresh dashboard stats:', error);
    }
  };

  const currentPlan = user?.plan || {
    name: 'Free',
    emailLimit: 100,
    templatesLimit: 3,
    smtpLimit: 1,
  };

  return (
    <DashboardContext.Provider value={{ refreshStats }}>
      <div className="dashboard-home">
        {/* Maintenance Banner */}
        {stats.maintenanceMode && (
          <div className="maintenance-banner">
            <div className="maintenance-content">
              <span className="maintenance-icon">⚠️</span>
              <div className="maintenance-text">
                <h4>System Maintenance</h4>
                <p>{stats.maintenanceMsg || 'We\'re currently under maintenance. Please check back soon.'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="dashboard-header">
          <h2>Welcome back, {user?.name || 'SmartMailer'} 👋</h2>
          <p>Here’s a quick summary of your SmartMail account performance.</p>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card glow">
            <h3>Emails Sent</h3>
            <p className="stat-value">{stats.emailsSent} / {currentPlan.emailLimit}</p>
            <span className="stat-sub">This month</span>
          </div>

          <div className="stat-card glow">
            <h3>Templates</h3>
            <p className="stat-value">{stats.templatesCount} / {currentPlan.templatesLimit}</p>
            <span className="stat-sub">Active templates</span>
          </div>

          <div className="stat-card glow">
            <h3>SMTP Configs</h3>
            <p className="stat-value">{stats.smtpCount} / {currentPlan.smtpLimit}</p>
            <span className="stat-sub">Configured servers</span>
          </div>

          <div className="stat-card glow">
            <h3>Plan</h3>
            <p className="stat-value">{currentPlan.name}</p>
            <Link to="/dashboard/profile" className="upgrade-link">
              Manage Plan →
            </Link>
          </div>
        </div>

        {/* Email Activity Chart */}
        <div className="chart-section">
          <h3>Email Activity</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={emailActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2b2e35" />
                <XAxis
                  dataKey="date"
                  stroke="#888"
                  fontSize={12}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                  }}
                />
                <YAxis stroke="#888" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#16181d',
                    border: '1px solid #2b2e35',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  labelFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    });
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="emails"
                  stroke="#00f5a0"
                  strokeWidth={2}
                  dot={{ fill: '#00f5a0', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#00f5a0', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Links */}
        <div className="quick-links">
          <h3>Quick Access</h3>
          <div className="link-grid">
            <Link to="/dashboard/templates" className="quick-link-card">
              <span className="icon">🧩</span>
              <h4>Templates</h4>
              <p>Design and manage email templates</p>
            </Link>
            <Link to="/dashboard/smtp" className="quick-link-card">
              <span className="icon">📨</span>
              <h4>SMTP Configs</h4>
              <p>Manage your SMTP credentials</p>
            </Link>
            <Link to="/dashboard/apikeys" className="quick-link-card">
              <span className="icon">🔑</span>
              <h4>API Keys</h4>
              <p>Generate and manage API keys</p>
            </Link>
            <Link to="/dashboard/profile" className="quick-link-card">
              <span className="icon">⚙️</span>
              <h4>Settings</h4>
              <p>Update your profile and plan</p>
            </Link>
          </div>
        </div>
      </div>
    </DashboardContext.Provider>
  );
}
