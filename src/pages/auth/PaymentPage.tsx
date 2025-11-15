import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { plansService } from '../../services/plans';
import type { Plan } from '../../services/plans';
import { paymentsService } from '../../services/payments';
import { useAuth } from '../../hooks/useAuth';
import Navbar from '../../components/Navbar';
import '../../styles/auth.css';

export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const urlParams = new URLSearchParams(location.search);
  const selectedPlan = urlParams.get('plan') || (location.state as { selectedPlan?: string })?.selectedPlan;
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'momo'>('card');

  // Verify token is available for API calls
  useEffect(() => {
    const token = sessionStorage.getItem('token');
    console.log('PaymentPage: token from storage:', token ? 'exists' : 'missing');
    if (!token) {
      console.warn('PaymentPage: No token found in storage - payment will fail');
    }
  }, []);

  useEffect(() => {
    // Check for payment success from URL params
    const urlParams = new URLSearchParams(location.search);
    const paymentSuccess = urlParams.get('success');
    const sessionId = urlParams.get('session_id');

    if (paymentSuccess === 'true' && sessionId) {
      // Payment was successful, verify checkout session and update plan if needed
      const verifyAndRefresh = async () => {
        try {
          console.log('PaymentPage: Verifying checkout session:', sessionId);
          const result = await paymentsService.verifyCheckoutSession(sessionId);
          console.log('PaymentPage: Verification result:', result);

          if (result.success) {
            console.log('PaymentPage: Plan updated successfully');
            // Wait a moment for the database to be updated
            await new Promise(resolve => setTimeout(resolve, 1000));
            // Refresh user profile to get updated plan
            await refreshUser();
          } else {
            console.log('PaymentPage: Verification failed:', result.message);
          }

          // Clear temp token and redirect to login for paid plans
          sessionStorage.removeItem('tempToken');
          sessionStorage.removeItem('token'); // Remove temp token from token storage
          navigate('/login?message=payment_success', { replace: true });
        } catch (error) {
          console.error('Failed to verify checkout session:', error);
          // Still redirect to login, webhook might have handled it
          sessionStorage.removeItem('tempToken');
          sessionStorage.removeItem('token');
          navigate('/login?message=payment_success', { replace: true });
        }
      };

      verifyAndRefresh();
    }
  }, [location.search, refreshUser, navigate]);

  useEffect(() => {
    if (selectedPlan) {
      const fetchPlan = async () => {
        try {
          const plans = await plansService.getAll();
          const foundPlan = plans.find(p => p.type.toLowerCase() === selectedPlan.toLowerCase());
          if (foundPlan) {
            setPlan(foundPlan);
          } else {
            setError('Plan not found');
          }
        } catch {
          setError('Failed to load plan');
        }
      };
      fetchPlan();
    }
  }, [selectedPlan]);

  const handleCardPayment = async () => {
    if (!plan) return;

    setLoading(true);
    setError('');

    try {
      // Create checkout session for better UX
      const { url } = await plansService.createCheckoutSession(plan.id);
      // Redirect to Stripe checkout
      window.location.href = url;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      setError(err.response?.data?.message || 'Failed to initiate payment');
      setLoading(false);
    }
  };

  const handleMomoPayment = () => {
    // TODO: Implement MOMO MTN payment
    alert('MOMO MTN payment coming soon!');
  };

  if (!selectedPlan || !plan) {
    return (
      <div className="auth-page">
        <Navbar />
        <div className="auth-container">
          <p>Loading payment details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <Navbar />
      <div className="auth-container">
        <h2>Complete Your Payment</h2>
        <p className="sub">Selected Plan: {plan.name} - ${plan.price}/month</p>

        <div className="payment-methods">
          <div className="method-tabs">
            <button
              className={`tab ${paymentMethod === 'card' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('card')}
            >
              Card Payment
            </button>
            <button
              className={`tab ${paymentMethod === 'momo' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('momo')}
            >
              MOMO MTN
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          {paymentMethod === 'card' && (
            <div className="payment-form">
              <div className="form-group">
                <label>Card Details</label>
                <div className="card-element">
                  <p>Click below to proceed to secure Stripe checkout</p>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary full"
                onClick={handleCardPayment}
                disabled={loading}
              >
                {loading ? 'Processing...' : `Pay $${plan.price}`}
              </button>
            </div>
          )}

          {paymentMethod === 'momo' && (
            <div className="payment-form">
              <p>MOMO MTN payment integration coming soon.</p>
              <button
                type="button"
                className="btn-primary full"
                onClick={handleMomoPayment}
              >
                Pay with MOMO MTN
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
