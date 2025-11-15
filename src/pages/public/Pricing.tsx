import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import '../../styles/pricing.css';
import { useAuth } from '../../hooks/useAuth';
import { plansService } from '../../services/plans';
import type { Plan } from '../../services/plans';
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function Pricing() {
  const { user, isAuthenticated } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const selectedPlan = (location.state as { selectedPlan?: string })?.selectedPlan;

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
    if (!isAuthenticated) {
      window.location.href = '/register';
      return;
    }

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

  useEffect(() => {
    // If user came from registration with selected plan, auto-initiate payment
    if (selectedPlan && isAuthenticated) {
      const plan = plans.find(p => p.type === selectedPlan);
      if (plan) {
        handleUpgrade(plan.id);
      }
    }
  }, [selectedPlan, isAuthenticated, plans]);

  return (
    <div className="pricing-page">
      <Navbar showLogin />

      <section className="pricing container">
        <h1>Choose Your Plan</h1>
        <p className="pricing-sub">Start free, scale when you’re ready.</p>

        <div className="pricing-grid">
          {plans.map((plan) => {
            const isDiscountActive = plan.isDiscountActive && plan.discountPercent && plan.discountPercent > 0;
            const now = new Date();
            const discountStart = plan.discountStart ? new Date(plan.discountStart) : null;
            const discountEnd = plan.discountEnd ? new Date(plan.discountEnd) : null;
            const isWithinDateRange = discountStart && discountEnd ? now >= discountStart && now <= discountEnd : true;
            const discountValid = isDiscountActive && isWithinDateRange;
            const discountedPrice = discountValid ? plan.price * (1 - (plan.discountPercent! / 100)) : plan.price;

            return (
              <div key={plan.id} className={`pricing-card ${plan.type.toLowerCase()}`}>
                <h3>{plan.name}</h3>
                <h4>
                  {discountValid ? (
                    <>
                      <span style={{ textDecoration: 'line-through', color: '#888' }}>${plan.price.toFixed(2)}</span>{' '}
                      <span style={{ color: '#e74c3c' }}>${discountedPrice.toFixed(2)}</span> / month
                      <br />
                      <small style={{ color: '#e74c3c' }}>({plan.discountPercent!}% off)</small>
                    </>
                  ) : (
                    `$${plan.price.toFixed(2)} / month`
                  )}
                </h4>
                <ul>
                  <li>{plan.emailLimit === -1 ? 'Unlimited' : plan.emailLimit} emails / month</li>
                  <li>{plan.templatesLimit === -1 ? 'Unlimited' : plan.templatesLimit} Templates</li>
                  <li>{plan.smtpLimit === -1 ? 'Unlimited' : plan.smtpLimit} SMTP Configs</li>
                  <li>API Keys & OTP</li>
                  {plan.type === 'BUSINESS' && <li>Premium Support</li>}
                </ul>
                {isAuthenticated ? (
                  user?.plan?.id === plan.id ? (
                    <button className="btn-secondary" disabled>Current Plan</button>
                  ) : (
                    <button
                      className="btn-primary"
                      onClick={() => handleUpgrade(plan.id)}
                      disabled={loading}
                    >
                      {loading ? 'Upgrading...' : 'Upgrade'}
                    </button>
                  )
                ) : (
                  plan.price === 0 ? (
                    <a href="/register" className="btn-primary">Start Free</a>
                  ) : (
                    <a href={`/register?plan=${plan.type}`} className="btn-primary">Get Started</a>
                  )
                )}
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}
