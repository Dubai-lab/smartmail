interface AdminHeaderProps {
  onMenuClick: () => void;
}

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  return (
    <header className="admin-header-bar">
      <button className="menu-btn" onClick={onMenuClick}>
        ☰
      </button>
      <h3>Admin Control Panel</h3>
      <div className="admin-header-right">
        <div className="admin-role-badge">ADMIN</div>
        <img
          src="https://api.dicebear.com/9.x/avataaars/svg?seed=Admin"
          alt="Admin Avatar"
          className="admin-avatar"
        />
      </div>
    </header>
  );
}
