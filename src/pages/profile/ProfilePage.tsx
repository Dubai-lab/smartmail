import ProfileInfo from './ProfileInfo';
import ChangePassword from './ChangePassword';
import ProfilePlan from './ProfilePlan';
import '../../styles/profile.css';

export default function ProfilePage() {
  return (
    <div className="profile-page">
      <div className="profile-header">
        <h2>Profile & Settings</h2>
        <p>Manage your SmartMail account, security, and plan details.</p>
      </div>

      <div className="profile-sections">
        <ProfileInfo />
        <ChangePassword />
        <ProfilePlan />
      </div>
    </div>
  );
}
