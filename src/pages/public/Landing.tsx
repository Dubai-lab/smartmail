import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Banner from '../../components/Banner';
import Footer from '../../components/Footer';
import FreeTrial from './FreeTrial';
import '../../styles/landing.css';
import '../../styles/free-trial.css';
import { useState, useEffect } from 'react';
import { plansService } from '../../services/plans';
import type { Plan } from '../../services/plans';

export default function Landing() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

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

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % 3);
    }, 3000); // Change step every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const handlePlanSelect = (planType: string) => {
    // Navigate to register with plan selection
    navigate(`/register?plan=${planType}`);
  };
  return (
    <div className="landing">
      <Navbar />

      {/* BANNER SECTION */}
      <Banner />

      {/* HERO SECTION */}
      <section className="hero container">
        <div className="hero-left">
          <h1>
            Automate Email<br />
            Delivery the <span className="teal">Smart Way.</span>
          </h1>
          <p className="sub">
            Send, test, and manage your emails with one secure API.
          </p>
          <div className="hero-actions">
            <a href="/register" className="btn-primary">Get Started Free</a>
            <a href="/docs" className="btn-secondary">View Docs</a>
          </div>
        </div>

        <div className="hero-right">
          <div className="code-card">
            <pre>
{`sendMail({
  template: "OTP",
  apiKey: "YOUR_API_KEY",
});`}
            </pre>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="features container">
        <h2>Features</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <div className="f-icon">🧩</div>
            <div>
              <h3>Template Management</h3>
              <p>Create and customize email templates.</p>
            </div>
          </div>
          <div className="feature-card">
            <div className="f-icon">⚙️</div>
            <div>
              <h3>SMTP Configuration</h3>
              <p>Set up and manage your SMTP settings.</p>
            </div>
          </div>
          <div className="feature-card">
            <div className="f-icon">🔐</div>
            <div>
              <h3>API Key Integration</h3>
              <p>Generate and manage API keys securely.</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="how container">
        <h2>How It Works</h2>
        <div className="steps">
          <div className={`step ${currentStep === 0 ? 'active' : ''}`}>
            <div className="step-icon">📝</div>
            <span>Create</span>
          </div>
          <div className="arrow">→</div>
          <div className={`step ${currentStep === 1 ? 'active' : ''}`}>
            <div className="step-icon">⚙️</div>
            <span>Configure</span>
          </div>
          <div className="arrow">→</div>
          <div className={`step ${currentStep === 2 ? 'active' : ''}`}>
            <div className="step-icon">💻</div>
            <span>Integrate</span>
          </div>
        </div>

        <div className="intro-video">
          <video controls width="100%" height="auto">
            <source src="/video/intro.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>

        <div className="code-card wide">
          <pre>{`const sendMail = require("smartmail");`}</pre>
        </div>

        <blockquote className="quote">
          “Saves hours of setup time!” <span>— A developer exclaims.</span>
        </blockquote>
      </section>

      {/* 💰 PRICING SECTION (Newly Added Here) */}
      <section id="pricing" className="pricing container">
        <h2>Choose Your Plan</h2>
        <p className="pricing-sub">Start free, scale when you’re ready.</p>

        <div className="pricing-grid">
          {plans.map((plan) => (
            <div key={plan.id} className={`pricing-card ${plan.type.toLowerCase()}`}>
              <h3>{plan.name}</h3>
              <h4>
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
              </h4>
              <ul>
                <li>{plan.emailLimit === -1 ? 'Unlimited' : plan.emailLimit} emails / month</li>
                <li>{plan.templatesLimit === -1 ? 'Unlimited' : plan.templatesLimit} Templates</li>
                <li>{plan.smtpLimit === -1 ? 'Unlimited' : plan.smtpLimit} SMTP Configs</li>
                <li>API Keys & OTP</li>
                {plan.type === 'BUSINESS' && <li>Premium Support</li>}
              </ul>
              {plan.price === 0 ? (
                <a href="/register" className="btn-primary">Start Free</a>
              ) : (
                <button onClick={() => handlePlanSelect(plan.type)} className="btn-primary">Choose Plan</button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* FREE TRIAL SECTION */}
      <FreeTrial />

      <Footer />
    </div>
  );
}
