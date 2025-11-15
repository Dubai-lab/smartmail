import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import '../styles/layout.css';
import { useState } from 'react';
import { LogOut, LayoutDashboard, Layers, Settings, Activity, Users, CreditCard, FileText, PlusSquare, Megaphone } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out of the admin panel?')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="layout-container">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-logo">SmartMail<span>Admin</span></h2>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'active' : '')}>
            <LayoutDashboard size={18} /> Overview
          </NavLink>

          <NavLink to="/admin/plans" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Layers size={18} /> Manage Plans
          </NavLink>

          <NavLink to="/admin/logs" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Activity size={18} /> System Logs
          </NavLink>

          <NavLink to="/admin/user" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Users size={18} /> Manage Users
          </NavLink>

          <NavLink to="/admin/contact" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Users size={18} /> Manage Contacts
          </NavLink>

          <NavLink to="/admin/payments" className={({ isActive }) => (isActive ? 'active' : '')}>
            <CreditCard size={18} /> Payments
          </NavLink>

          {/* Blog Management */}
          <NavLink to="/admin/posts" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FileText size={18} /> Blog Posts
          </NavLink>

          <NavLink to="/admin/posts/create" className={({ isActive }) => (isActive ? 'active' : '')}>
            <PlusSquare size={18} /> Create Post
          </NavLink>

          {/* Banner Management */}
          <NavLink to="/admin/banners" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Megaphone size={18} /> Manage Banners
          </NavLink>

          <NavLink to="/admin/settings" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Settings size={18} /> Settings
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="layout-main">
        <header className="layout-header">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <h1>Admin Dashboard</h1>
        </header>

        <section className="layout-content">
          <Outlet />
        </section>
      </main>

    </div>
  );
}
