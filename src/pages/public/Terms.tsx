import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import '../../styles/terms.css';

export default function Terms() {
  return (
    <div className="terms-page">
      <Navbar />

      <div className="terms-container container">
        <header className="terms-header">
          <h1>Terms of Service</h1>
          <p className="last-updated">Last updated: {new Date().toLocaleDateString()}</p>
        </header>

        <div className="terms-content">

          <section className="terms-section">
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing and using SmartMail ("the Service"), you accept and agree to be bound by the terms
              and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
            </p>
          </section>

          <section className="terms-section">
            <h2>2. Description of Service</h2>
            <p>
              SmartMail is an email delivery service that provides:
            </p>
            <ul>
              <li>Email template creation and management</li>
              <li>SMTP configuration and testing</li>
              <li>API-based email sending</li>
              <li>OTP generation and delivery</li>
              <li>Email tracking and analytics</li>
              <li>Subscription-based access control</li>
            </ul>
          </section>

          <section className="terms-section">
            <h2>3. User Accounts and Registration</h2>
            <h3>3.1 Account Creation</h3>
            <p>
              To use SmartMail, you must create an account by providing accurate and complete information.
              You are responsible for maintaining the confidentiality of your account credentials.
            </p>

            <h3>3.2 Account Security</h3>
            <p>
              You agree to:
            </p>
            <ul>
              <li>Keep your password secure and confidential</li>
              <li>Notify us immediately of any unauthorized use</li>
              <li>Be responsible for all activities under your account</li>
              <li>Use strong, unique passwords</li>
            </ul>
          </section>

          <section className="terms-section">
            <h2>4. Acceptable Use Policy</h2>
            <h3>4.1 Permitted Use</h3>
            <p>You may use SmartMail to send:</p>
            <ul>
              <li>Transactional emails (order confirmations, receipts)</li>
              <li>OTP and verification codes</li>
              <li>Password reset notifications</li>
              <li>Welcome and onboarding emails</li>
              <li>Marketing emails (with proper consent)</li>
            </ul>

            <h3>4.2 Prohibited Activities</h3>
            <p>You may NOT use SmartMail to send:</p>
            <ul>
              <li>Spam or unsolicited emails</li>
              <li>Malicious content or malware</li>
              <li>Phishing attempts</li>
              <li>Harassment or abusive content</li>
              <li>Illegal content</li>
              <li>Emails impersonating others</li>
            </ul>

            <h3>4.3 Content Standards</h3>
            <p>All email content must comply with:</p>
            <ul>
              <li>Anti-Spam laws (CAN-SPAM, GDPR, etc.)</li>
              <li>Local telecommunications regulations</li>
              <li>Recipient consent requirements</li>
              <li>Truthful and accurate information</li>
            </ul>
          </section>

          <section className="terms-section">
            <h2>5. API Usage and Rate Limits</h2>
            <h3>5.1 API Access</h3>
            <p>
              API access is granted through API keys generated in your dashboard.
              Each API key is tied to your account and usage limits.
            </p>

            <h3>5.2 Rate Limits</h3>
            <p>
              Usage is limited by your subscription plan. Exceeding limits may result in:
            </p>
            <ul>
              <li>Temporary API throttling</li>
              <li>Account suspension</li>
              <li>Additional charges</li>
            </ul>

            <h3>5.3 API Best Practices</h3>
            <p>You agree to:</p>
            <ul>
              <li>Use reasonable request rates</li>
              <li>Handle API errors gracefully</li>
              <li>Keep API keys secure</li>
              <li>Not attempt to circumvent rate limits</li>
            </ul>
          </section>

          <section className="terms-section">
            <h2>6. Payment Terms</h2>
            <h3>6.1 Billing</h3>
            <p>
              Services are billed according to your selected plan. Payments are processed securely through Stripe.
            </p>

            <h3>6.2 Subscription Management</h3>
            <p>
              Subscriptions automatically renew unless cancelled. You may upgrade or downgrade at any time.
            </p>

            <h3>6.3 Refunds</h3>
            <p>
              Refunds are provided within 30 days of purchase for unused services, subject to our refund policy.
            </p>

            <h3>6.4 Late Payments</h3>
            <p>
              Failure to pay may result in service suspension or termination.
            </p>
          </section>

          <section className="terms-section">
            <h2>7. Data Privacy and Security</h2>
            <h3>7.1 Data Collection</h3>
            <p>We collect:</p>
            <ul>
              <li>Account information (name, email, payment details)</li>
              <li>Email sending data and analytics</li>
              <li>API usage logs</li>
              <li>SMTP configuration data</li>
            </ul>

            <h3>7.2 Data Usage</h3>
            <p>Your data is used to:</p>
            <ul>
              <li>Provide the SmartMail service</li>
              <li>Process payments</li>
              <li>Send service notifications</li>
              <li>Improve our services</li>
              <li>Comply with legal obligations</li>
            </ul>

            <h3>7.3 Data Security</h3>
            <p>
              We implement industry-standard security measures including encryption,
              access controls, and regular security audits.
            </p>

            <h3>7.4 Data Retention</h3>
            <p>
              Data is retained according to our privacy policy and applicable laws.
            </p>
          </section>

          <section className="terms-section">
            <h2>8. Intellectual Property</h2>
            <h3>8.1 Our IP</h3>
            <p>
              SmartMail, its software, and related materials are protected by intellectual property laws.
              You receive a limited license to use our services.
            </p>

            <h3>8.2 Your Content</h3>
            <p>
              You retain ownership of your email templates and content. By using SmartMail,
              you grant us permission to process and deliver your content.
            </p>

            <h3>8.3 Feedback</h3>
            <p>
              Any feedback or suggestions you provide may be used to improve our services.
            </p>
          </section>

          <section className="terms-section">
            <h2>9. Service Availability</h2>
            <h3>9.1 Uptime Guarantee</h3>
            <p>
              We strive for 99.9% uptime but do not guarantee uninterrupted service.
            </p>

            <h3>9.2 Maintenance</h3>
            <p>
              Scheduled maintenance will be communicated in advance when possible.
            </p>

            <h3>9.3 Service Changes</h3>
            <p>
              We may modify or discontinue features with reasonable notice.
            </p>
          </section>

          <section className="terms-section">
            <h2>10. Termination</h2>
            <h3>10.1 Termination by User</h3>
            <p>
              You may terminate your account at any time through your dashboard.
            </p>

            <h3>10.2 Termination by Us</h3>
            <p>
              We may terminate or suspend your account for violations of these terms.
            </p>

            <h3>10.3 Effect of Termination</h3>
            <p>
              Upon termination, your access to the service ends, but we may retain data as required by law.
            </p>
          </section>

          <section className="terms-section">
            <h2>11. Limitation of Liability</h2>
            <p>
              SmartMail's liability is limited to the amount paid for services in the 12 months preceding the claim.
              We are not liable for indirect, incidental, or consequential damages.
            </p>
          </section>

          <section className="terms-section">
            <h2>12. Indemnification</h2>
            <p>
              You agree to indemnify and hold SmartMail harmless from any claims arising from your use of the service,
              including violations of these terms or applicable laws.
            </p>
          </section>

          <section className="terms-section">
            <h2>13. Governing Law</h2>
            <p>
              These terms are governed by the laws of [Your Jurisdiction]. Any disputes will be resolved in the courts of [Your Jurisdiction].
            </p>
          </section>

          <section className="terms-section">
            <h2>14. Changes to Terms</h2>
            <p>
              We may update these terms with reasonable notice. Continued use constitutes acceptance of changes.
            </p>
          </section>

          <section className="terms-section">
            <h2>15. Contact Information</h2>
            <p>
              For questions about these terms, contact us at:
            </p>
            <ul>
              <li>Email: legal@smartmail.io</li>
              <li>Support: support@smartmail.io</li>
              <li>Address: [Your Business Address]</li>
            </ul>
          </section>

          <section className="terms-section">
            <h2>16. Severability</h2>
            <p>
              If any provision of these terms is found invalid, the remaining provisions remain in effect.
            </p>
          </section>

          <section className="terms-section">
            <h2>17. Entire Agreement</h2>
            <p>
              These terms constitute the entire agreement between you and SmartMail regarding the service.
            </p>
          </section>

        </div>
      </div>

      <Footer />
    </div>
  );
}
