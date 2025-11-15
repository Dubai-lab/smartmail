import { useState, useEffect } from 'react';
import { paymentsService } from '../../../services/payments';
import type { Payment } from '../../../services/payments';
import { useAuth } from '../../../hooks/useAuth';
import { plansService } from '../../../services/plans';
import type { Plan } from '../../../services/plans';
import { Check } from 'lucide-react';
import '../../../styles/payments.css';

export default function UserPaymentsPage() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [upgradeLoading, setUpgradeLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userPayments, availablePlans] = await Promise.all([
          paymentsService.getUserPayments(),
          plansService.getAll()
        ]);
        setPayments(userPayments);
        setPlans(availablePlans);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpgrade = async (planId: string) => {
    setUpgradeLoading(true);
    try {
      const { url } = await plansService.createCheckoutSession(planId);
      window.location.href = url;
    } catch (error) {
      console.error('Upgrade failed:', error);
      alert('Upgrade failed. Please try again.');
    } finally {
      setUpgradeLoading(false);
    }
  };

  const currentPlan = user?.plan || {
    name: 'Free Plan',
    emailLimit: 100,
    smtpLimit: 1,
    templatesLimit: 3,
    price: 0,
  };

  if (loading) {
    return <div className="user-payments-page">Loading...</div>;
  }

  return (
    <div className="user-payments-page">
      {/* --- Payment History --- */}
      <h2>Payment History</h2>
      <div className="payments-table">
        <table>
          <thead>
            <tr>
              <th>Plan</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id}>
                <td>{payment.plan?.name || 'N/A'}</td>
                <td>${payment.amount}</td>
                <td>{payment.method}</td>
                <td>
                  <span className={`status-badge ${payment.status.toLowerCase()}`}>
                    {payment.status}
                  </span>
                </td>
                <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- Current Plan Summary --- */}
      <div className="current-plan-section">
        <h3>Your Current Plan</h3>
        <div className="plan-info">
          <div className="plan-header">
            <h4>{currentPlan.name}</h4>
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

      {/* --- Available Plans Section --- */}
      <div className="available-plans-section">
        <h3>Available Plans</h3>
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
                    <h4>{plan.name}</h4>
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
                      disabled={upgradeLoading}
                    >
                      {upgradeLoading ? 'Processing...' : 'Upgrade to ' + plan.name}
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
