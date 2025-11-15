import { useState, useEffect } from 'react';
import '../../styles/admin.css';
import { adminService } from '../../services/admin';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    systemEmail: 'no-reply@smartmail.io',
    defaultSMTPHost: 'smtp.gmail.com',
    defaultSMTPPort: 587,
    maintenanceMode: false,
    maintenanceMsg: 'We’re currently under maintenance. Please check back soon.',
    enforce2FA: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await adminService.getSettings();
        setSettings({
          systemEmail: data.systemEmail || 'no-reply@smartmail.io',
          defaultSMTPHost: data.defaultSMTPHost || 'smtp.gmail.com',
          defaultSMTPPort: data.defaultSMTPPort || 587,
          maintenanceMode: data.maintenanceMode || false,
          maintenanceMsg: data.maintenanceMsg || 'We’re currently under maintenance. Please check back soon.',
          enforce2FA: data.enforce2FA || false,
        });
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, type, value } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setSettings({
      ...settings,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSave = async () => {
    try {
      await adminService.updateSettings(settings);
      alert('✅ System settings updated successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('❌ Failed to update settings. Please try again.');
    }
  };

  if (loading) {
    return <div className="admin-page">Loading settings...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>System Settings</h2>
        <button className="btn small" onClick={handleSave}>
          Save Changes
        </button>
      </div>

      <div className="settings-form">
        <div className="settings-group">
          <h3>General</h3>
          <label>
            System Email
            <input
              type="email"
              name="systemEmail"
              value={settings.systemEmail}
              onChange={handleChange}
            />
          </label>
        </div>

        <div className="settings-group">
          <h3>Default SMTP</h3>
          <label>
            Host
            <input
              type="text"
              name="defaultSMTPHost"
              value={settings.defaultSMTPHost}
              onChange={handleChange}
            />
          </label>

          <label>
            Port
            <input
              type="number"
              name="defaultSMTPPort"
              value={settings.defaultSMTPPort}
              onChange={handleChange}
            />
          </label>
        </div>

        <div className="settings-group">
          <h3>Maintenance Mode</h3>
          <label className="toggle-label">
            <input
              type="checkbox"
              name="maintenanceMode"
              checked={settings.maintenanceMode}
              onChange={handleChange}
            />
            Enable Maintenance Mode
          </label>
          {settings.maintenanceMode && (
            <textarea
              name="maintenanceMsg"
              rows={3}
              value={settings.maintenanceMsg}
              onChange={handleChange}
            />
          )}
        </div>

        <div className="settings-group">
          <h3>Security</h3>
          <label className="toggle-label">
            <input
              type="checkbox"
              name="enforce2FA"
              checked={settings.enforce2FA}
              onChange={handleChange}
            />
            Enforce Two-Factor Authentication (2FA)
          </label>
        </div>
      </div>
    </div>
  );
}
