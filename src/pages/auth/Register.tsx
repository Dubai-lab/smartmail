import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { plansService } from '../../services/plans';
import type { Plan } from '../../services/plans';
import Navbar from '../../components/Navbar';
import '../../styles/auth.css';

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { register, registerWithSkipLogin } = useAuth();

  useEffect(() => {
    // Fetch all plans
    const fetchPlans = async () => {
      try {
        const allPlans = await plansService.getAll();
        setPlans(allPlans);
      } catch (err) {
        console.error('Failed to fetch plans:', err);
      }
    };
    fetchPlans();
  }, []);

  useEffect(() => {
    // Check if user came from landing page with plan selection
    const urlParams = new URLSearchParams(location.search);
    const planFromUrl = urlParams.get('plan');
    const state = location.state as { selectedPlan?: string };
    if (planFromUrl) {
      setSelectedPlan(planFromUrl);
      // Find the plan ID for the selected plan type
      const plan = plans.find(p => p.type.toLowerCase() === planFromUrl.toLowerCase());
      if (plan) {
        setSelectedPlanId(plan.id);
      }
    } else if (state?.selectedPlan) {
      setSelectedPlan(state.selectedPlan);
      const selectedPlanFromState = state.selectedPlan;
      const plan = plans.find(p => p.type.toLowerCase() === selectedPlanFromState.toLowerCase());
      if (plan) {
        setSelectedPlanId(plan.id);
      }
    }
  }, [location.search, location.state, plans]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      // For paid plans, use skip login registration
      if (selectedPlan && selectedPlan !== 'FREE' && selectedPlanId) {
        const { tempToken } = await registerWithSkipLogin(form.name, form.email, form.password, selectedPlanId);
        console.log('Register: tempToken received:', tempToken ? 'exists' : 'missing');
        // Store temp token for payment page - store both tempToken and token for redundancy
        sessionStorage.setItem('tempToken', tempToken);
        sessionStorage.setItem('token', tempToken);
        console.log('Register: tempToken stored in sessionStorage');
        console.log('Register: token also stored in sessionStorage for redundancy');
        navigate(`/payment?plan=${selectedPlan}`);
      } else {
        // For free plan, register normally
        await register(form.name, form.email, form.password);
        navigate('/dashboard');
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar />
      <div className="auth-container">
        <h2>Create an Account</h2>
        <p className="sub">Start automating emails with SmartMail</p>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="John Doe"
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn-primary full" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <p className="switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
