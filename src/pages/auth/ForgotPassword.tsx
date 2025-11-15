import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { authService, type ForgotPasswordData } from '../../services/auth';
import '../../styles/auth.css';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ForgotPasswordData>({
    email: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await authService.forgotPassword(formData);
      setMessage('Password reset OTP sent to your email! Check your inbox and enter the code on the next page.');
      setTimeout(() => {
        navigate(`/reset-password?email=${encodeURIComponent(formData.email)}`);
      }, 3000);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar showLogin />
      <div className="auth-container">
        <h2>Forgot Password</h2>
        <p className="sub">Enter your email to receive a password reset OTP</p>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>

          <button type="submit" className="btn-primary full" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset OTP'}
          </button>

          <p className="switch">
            Remembered your password? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
