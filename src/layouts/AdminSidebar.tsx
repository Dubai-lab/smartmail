import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const links = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/plans', label: 'Manage Plans', icon: '💼' },
    { path: '/admin/users', label: 'Manage Users', icon: '👥' },
    { path: '/admin/contact', label: 'Manage Contacts', icon: '📞' },
    { path: '/admin/payments', label: 'Payments', icon: '💳' },
    { path: '/admin/logs', label: 'System Logs', icon: '🧾' },
    { path: '/admin/settings', label: 'Settings', icon: '⚙️' },
    { path: '/admin/banners', label: 'Manage Banners', icon: '📢' },

  ];

  return (
    <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="admin-logo" onClick={onClose}>SmartMail Admin</div>
      <nav className="admin-nav">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={location.pathname === link.path ? 'active' : ''}
            onClick={onClose}
          >
            <span>{link.icon}</span> {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
