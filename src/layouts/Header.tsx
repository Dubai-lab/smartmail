interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="dashboard-header-bar">
      <button className="menu-btn" onClick={onMenuClick}>
        ☰
      </button>
      <h3>SmartMail Dashboard</h3>
      <div className="header-right">
        <img
          src="https://api.dicebear.com/9.x/avataaars/svg?seed=SmartUser"
          alt="User Avatar"
          className="user-avatar"
        />
      </div>
    </header>
  );
}
