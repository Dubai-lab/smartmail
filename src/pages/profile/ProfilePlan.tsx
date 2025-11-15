import { useAuth } from '../../hooks/useAuth';
import { plansService } from '../../services/plans';
import type { Plan } from '../../services/plans';
import { useState, useEffect } from 'react';
import { CreditCard, Check } from 'lucide-react';

export default function ProfilePlan() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const availablePlans = await plansService.getAll();
        setPlans(availablePlans);
      } catch (error) {
        console.error('Failed to fetch plans:', error);
      }
    };
    fetchPlans();
  }, []);

  const handleUpgrade = async (planId: string) => {
    setLoading(true);
    try {
      const { url } = await plansService.createCheckoutSession(planId);
      window.location.href = url;
    } catch (error) {
      console.error('Upgrade failed:', error);
      alert('Upgrade failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentPlan = user?.plan || {
    name: 'Free Plan',
    emailLimit: 100,
    smtpLimit: 1,
    templatesLimit: 3,
    price: 0,
  };

  return (
    <div className="profile-card">
      <div className="profile-card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CreditCard size={20} color="#00f5a0" />
          <h3>Subscription Plan</h3>
        </div>
      </div>

      {/* Current Plan Section */}
      <div className="current-plan-section">
        <h4>Your Current Plan</h4>
        <div className="plan-info">
          <div className="plan-header">
            <h5>{currentPlan.name}</h5>
            <span className="plan-price">${currentPlan.price}/month</span>
          </div>
          <ul className="plan-features">
            <li>
              <Check size={16} />
              <span>{currentPlan.emailLimit} emails per month</span>
            </li>
            <li>
              <Check size={16} />
              <span>{currentPlan.smtpLimit} SMTP configuration{currentPlan.smtpLimit !== 1 ? 's' : ''}</span>
            </li>
            <li>
              <Check size={16} />
              <span>{currentPlan.templatesLimit} email template{currentPlan.templatesLimit !== 1 ? 's' : ''}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Available Plans Section */}
      <div className="available-plans-section">
        <h4>Available Plans</h4>
        <div className="plans-grid">
          {plans
            .filter((plan) => {
              // Don't show Free plan in available plans
              if (plan.type === 'FREE') return false;

              // Don't show current plan
              if (user?.plan?.id === plan.id) return false;

              // Determine user's current plan type
              const userPlanType = user?.plan?.type || 'FREE';

              // For Free users, show Professional and Business
              if (userPlanType === 'FREE') {
                return plan.type === 'PROFESSIONAL' || plan.type === 'BUSINESS';
              }

              // For Professional users, show only Business
              if (userPlanType === 'PROFESSIONAL') {
                return plan.type === 'BUSINESS';
              }

              // For Business users, don't show any available plans
              return false;
            })
            .map((plan) => {
              const isCurrentPlan = user?.plan?.id === plan.id;
              return (
                <div key={plan.id} className={`plan-card ${isCurrentPlan ? 'active' : ''}`}>
                  <div className="plan-card-header">
                    <h5>{plan.name}</h5>
                    {isCurrentPlan && <span className="current-badge">Current</span>}
                  </div>
                  <div className="plan-card-price">
                    {plan.price === 0 ? 'Free' : (() => {
                      const discountValid = plan.isDiscountActive && plan.discountPercent && plan.discountPercent > 0;
                      const discountedPrice = discountValid ? plan.price * (1 - (plan.discountPercent! / 100)) : plan.price;

                      return discountValid ? (
                        <>
                          <span style={{ textDecoration: 'line-through', color: '#888' }}>${plan.price.toFixed(2)}</span>{' '}
                          <span style={{ color: '#e74c3c' }}>${discountedPrice.toFixed(2)}</span> / month
                          <br />
                          <small style={{ color: '#e74c3c' }}>({plan.discountPercent!}% off)</small>
                        </>
                      ) : (
                        `$${plan.price.toFixed(2)} / month`
                      );
                    })()}
                  </div>
                  <ul className="plan-card-features">
                    <li>
                      <Check size={14} />
                      <span>{plan.emailLimit} emails/month</span>
                    </li>
                    <li>
                      <Check size={14} />
                      <span>{plan.smtpLimit} SMTP config{plan.smtpLimit !== 1 ? 's' : ''}</span>
                    </li>
                    <li>
                      <Check size={14} />
                      <span>{plan.templatesLimit} template{plan.templatesLimit !== 1 ? 's' : ''}</span>
                    </li>
                  </ul>
                  {!isCurrentPlan && (
                    <button
                      className="btn-upgrade"
                      onClick={() => handleUpgrade(plan.id)}
                      disabled={loading}
                    >
                      {loading ? 'Processing...' : 'Upgrade to ' + plan.name}
                    </button>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
