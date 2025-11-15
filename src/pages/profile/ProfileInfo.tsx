import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/auth';
import { Edit2, X, Check } from 'lucide-react';

export default function ProfileInfo() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phoneNumber: user?.phoneNumber || '',
    bio: user?.bio || '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phoneNumber: user.phoneNumber || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        // For now, just update local state. In a real app, you'd upload to server
        console.log('Image upload not implemented yet');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const updatedUser = await authService.updateProfile(formData);
      setUser(updatedUser);
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
      setError('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      phoneNumber: user?.phoneNumber || '',
      bio: user?.bio || '',
    });
    setIsEditing(false);
    setError('');
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="profile-card">
      <div className="profile-card-header">
        <h3>Personal Information</h3>
        {!isEditing && (
          <button
            className="btn-edit-toggle"
            onClick={() => setIsEditing(true)}
            title="Edit profile"
          >
            <Edit2 size={18} />
            Edit
          </button>
        )}
      </div>

      <div className="profile-content">
        {/* Avatar Section */}
        <div className="profile-avatar-section">
          <div className="profile-avatar">
            <img
              src={user.profileImage || 'https://api.dicebear.com/9.x/avataaars/svg?seed=SmartUser'}
              alt="Profile"
            />
            {isEditing && (
              <label className="upload-btn">
                Change Photo
                <input type="file" accept="image/*" onChange={handleImageUpload} />
              </label>
            )}
          </div>
        </div>

        {/* Information Section */}
        <div className="profile-details">
          {!isEditing ? (
            // View Mode
            <div className="info-display">
              <div className="info-item">
                <span className="info-label">Full Name</span>
                <span className="info-value">{user.name || 'Not provided'}</span>
              </div>

              <div className="info-item">
                <span className="info-label">Email Address</span>
                <div className="email-display">
                  <span className="info-value">{user.email}</span>
                  {user.isVerified ? (
                    <span className="verified-badge">✔ Verified</span>
                  ) : (
                    <button
                      type="button"
                      className="btn-verify"
                      onClick={async () => {
                        try {
                          await authService.sendVerification({ email: user.email });
                          navigate(`/verify-email?email=${encodeURIComponent(user.email)}`);
                        } catch (e) {
                          console.error(e);
                          alert('Failed to send verification email.');
                        }
                      }}
                    >
                      Verify Email
                    </button>
                  )}
                </div>
              </div>

              <div className="info-item">
                <span className="info-label">Phone Number</span>
                <span className="info-value">{user.phoneNumber || 'Not provided'}</span>
              </div>

              <div className="info-item">
                <span className="info-label">Bio</span>
                <span className="info-value bio-text">{user.bio || 'Not provided'}</span>
              </div>
            </div>
          ) : (
            // Edit Mode
            <form className="profile-form" onSubmit={handleSubmit}>
              {error && <div className="error-message">{error}</div>}

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input type="email" value={user.email} readOnly disabled />
                <small className="form-hint">Email cannot be changed</small>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="form-group">
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  placeholder="Tell us about yourself"
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  <X size={16} />
                  Cancel
                </button>
                <button type="submit" className="btn-save" disabled={loading}>
                  <Check size={16} />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
