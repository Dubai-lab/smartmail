import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import '../../styles/features.css';
import { useState, useEffect } from 'react';
import { plansService } from '../../services/plans';
import type { Plan } from '../../services/plans';

export default function Features() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);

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

  const handlePlanSelect = (planType: string) => {
    navigate(`/register?plan=${planType}`);
  };

  return (
    <div className="features-page">
      <Navbar />

      {/* Hero Section */}
      <section className="features-hero container">
        <div className="hero-content">
          <h1>Powerful Features for Modern Email Delivery</h1>
          <p>Everything you need to send, manage, and track emails at scale</p>
          <div className="hero-actions">
            <a href="/register" className="btn-primary">Start Building</a>
            <a href="/docs" className="btn-secondary">View API Docs</a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="feature-showcase">
            <div className="showcase-item">
              <span className="icon">📧</span>
              <span>Send Emails</span>
            </div>
            <div className="showcase-item">
              <span className="icon">🎨</span>
              <span>Design Templates</span>
            </div>
            <div className="showcase-item">
              <span className="icon">📊</span>
              <span>Track Performance</span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="core-features container">
        <h2>Core Features</h2>
        <div className="features-grid">

          <div className="feature-card">
            <div className="feature-icon">🧩</div>
            <h3>Visual Template Builder</h3>
            <p>Create stunning email templates with our drag-and-drop editor. No coding required.</p>
            <ul>
              <li>Intuitive visual editor</li>
              <li>Template versioning</li>
              <li>Variable substitution</li>
              <li>HTML export</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⚙️</div>
            <h3>SMTP Configuration</h3>
            <p>Connect your favorite email providers with ease. Test connections before going live.</p>
            <ul>
              <li>Multiple provider support</li>
              <li>Connection testing</li>
              <li>Secure credential storage</li>
              <li>Per-API key assignment</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔑</div>
            <h3>API Key Management</h3>
            <p>Generate and manage API keys for secure email sending. Full control over access.</p>
            <ul>
              <li>Secure key generation</li>
              <li>Activation/deactivation</li>
              <li>Usage tracking</li>
              <li>Rate limiting</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📧</div>
            <h3>Email Delivery</h3>
            <p>Reliable email delivery with comprehensive logging and tracking capabilities.</p>
            <ul>
              <li>High deliverability</li>
              <li>OTP generation</li>
              <li>Email logging</li>
              <li>Status tracking</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon">💳</div>
            <h3>Subscription Management</h3>
            <p>Flexible plans that grow with your business. Upgrade or downgrade anytime.</p>
            <ul>
              <li>Multiple pricing tiers</li>
              <li>Stripe integration</li>
              <li>Usage analytics</li>
              <li>Automatic billing</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🛡️</div>
            <h3>Security & Reliability</h3>
            <p>Enterprise-grade security with comprehensive access controls and monitoring.</p>
            <ul>
              <li>JWT authentication</li>
              <li>Plan-based limits</li>
              <li>Input validation</li>
              <li>Activity logging</li>
            </ul>
          </div>

        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works container">
        <h2>How It Works</h2>
        <div className="steps-grid">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Sign Up</h3>
            <p>Create your account and choose a plan that fits your needs.</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Configure</h3>
            <p>Set up your SMTP settings and generate API keys for integration.</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Send Emails</h3>
            <p>Use our API to send emails, OTPs, and notifications instantly.</p>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <h3>Monitor & Scale</h3>
            <p>Track performance and upgrade your plan as your business grows.</p>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="use-cases container">
        <h2>Perfect For</h2>
        <div className="use-cases-grid">
          <div className="use-case">
            <div className="use-case-icon">🔐</div>
            <h3>User Authentication</h3>
            <p>Send OTP codes for login, registration, and password reset flows.</p>
          </div>
          <div className="use-case">
            <div className="use-case-icon">🛒</div>
            <h3>E-commerce</h3>
            <p>Order confirmations, shipping updates, and promotional emails.</p>
          </div>
          <div className="use-case">
            <div className="use-case-icon">📱</div>
            <h3>Mobile Apps</h3>
            <p>Push notification emails and user engagement campaigns.</p>
          </div>
          <div className="use-case">
            <div className="use-case-icon">🏢</div>
            <h3>Business Applications</h3>
            <p>Transactional emails, notifications, and system alerts.</p>
          </div>
        </div>
      </section>

      {/* Plans Comparison */}
      <section className="plans-comparison container">
        <h2>Choose Your Plan</h2>
        <p>Start free and scale as you grow</p>
        <div className="plans-grid">
          {plans.map((plan) => (
            <div key={plan.id} className={`plan-card ${plan.type.toLowerCase()}`}>
              <h3>{plan.name}</h3>
              <div className="plan-price">
                <span className="amount">${plan.price}</span>
                <span className="period">/month</span>
              </div>
              <ul>
                <li>{plan.emailLimit === -1 ? 'Unlimited' : `${plan.emailLimit.toLocaleString()} emails`}/month</li>
                <li>{plan.templatesLimit === -1 ? 'Unlimited' : plan.templatesLimit} templates</li>
                <li>{plan.smtpLimit === -1 ? 'Unlimited' : plan.smtpLimit} SMTP configs</li>
                <li>API keys & OTP</li>
                <li>Email logging</li>
                {plan.type === 'BUSINESS' && <li>Priority support</li>}
              </ul>
              {plan.price === 0 ? (
                <a href="/register" className="btn-primary">Start Free</a>
              ) : (
                <button onClick={() => handlePlanSelect(plan.type)} className="btn-primary">
                  Choose Plan
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2>Ready to Get Started?</h2>
          <p>Join thousands of developers building better email experiences</p>
          <div className="cta-actions">
            <a href="/register" className="btn-primary large">Start Free Trial</a>
            <a href="/docs" className="btn-secondary large">Read Documentation</a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
