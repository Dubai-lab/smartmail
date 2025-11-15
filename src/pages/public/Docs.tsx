import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import '../../styles/docs.css';
import { useState, useEffect } from 'react';
import { plansService, type Plan } from '../../services/plans';

export default function Docs() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const plansData = await plansService.getAll();
        setPlans(plansData);
      } catch (error) {
        console.error('Failed to load plans:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPlans();
  }, []);

  return (
    <div className="docs">
      <Navbar />

      <div className="docs-container">
        {/* Header */}
        <header className="docs-header">
          <h1>📚 SmartMail API Documentation</h1>
          <p>Integrate SmartMail into your application with our REST API</p>
        </header>

        {/* Quick Start */}
        <section className="docs-section">
          <h2>🚀 Quick Start</h2>
          <p>Get up and running in 3 simple steps:</p>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Sign Up & Configure</h3>
              <ul>
                <li>Create your SmartMail account</li>
                <li>Configure your SMTP settings</li>
                <li>Create email templates (optional)</li>
                <li>Generate an API key</li>
              </ul>
            </div>

            <div className="step-card">
              <div className="step-number">2</div>
              <h3>Install SDK (Optional)</h3>
              <pre><code>npm install smartmail-sdk</code></pre>
              <p>Or use our REST API directly</p>
            </div>

            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Send Your First Email</h3>
              <p>Use the API to send emails</p>
            </div>
          </div>
        </section>

        {/* API Reference */}
        <section className="docs-section">
          <h2>🔧 API Reference</h2>

          <div className="endpoint">
            <h3>Send Email</h3>
            <div className="method">POST</div>
            <code className="endpoint-url">/mail/send</code>

            <h4>Request Body</h4>
            <pre><code>{`{
  "apiKey": "your-api-key-here",
  "recipient": "user@example.com",
  "templateId": "template-uuid", // optional
  "subject": "Your Email Subject", // optional if using template
  "html": "<p>Your HTML content</p>", // optional if using template
  "variables": {
    "OTP": "123456",
    "USER_NAME": "John Doe",
    "RESET_LINK": "https://yourapp.com/reset/abc123"
  },
  "type": "OTP" // optional: OTP, PASSWORD_RESET, WELCOME, NOTIFICATION, OTHER
}`}</code></pre>

            <h4>Response</h4>
            <pre><code>{`{
  "success": true,
  "messageId": "message-id-from-smtp",
  "emailLogId": "log-uuid",
  "generatedOTP": "123456" // only if OTP was auto-generated
}`}</code></pre>
          </div>

          <div className="endpoint">
            <h3>Get Templates</h3>
            <div className="method">GET</div>
            <code className="endpoint-url">/templates</code>
            <p>Requires JWT authentication</p>
          </div>

          <div className="endpoint">
            <h3>Create Template</h3>
            <div className="method">POST</div>
            <code className="endpoint-url">/templates</code>
            <p>Requires JWT authentication</p>
          </div>

          <div className="endpoint">
            <h3>Get API Keys</h3>
            <div className="method">GET</div>
            <code className="endpoint-url">/apikeys</code>
            <p>Requires JWT authentication</p>
          </div>

          <div className="endpoint">
            <h3>Create API Key</h3>
            <div className="method">POST</div>
            <code className="endpoint-url">/apikeys</code>
            <p>Requires JWT authentication</p>
          </div>

          <div className="endpoint">
            <h3>Get SMTP Configurations</h3>
            <div className="method">GET</div>
            <code className="endpoint-url">/smtp</code>
            <p>Requires JWT authentication</p>
          </div>

          <div className="endpoint">
            <h3>Create SMTP Configuration</h3>
            <div className="method">POST</div>
            <code className="endpoint-url">/smtp</code>
            <p>Requires JWT authentication</p>
          </div>
        </section>

        {/* Authentication */}
        <section className="docs-section">
          <h2>🔐 Authentication</h2>
          <p>Two types of authentication are used:</p>

          <h4>API Key Authentication (for sending emails)</h4>
          <p>Include your API key in the request body for email sending endpoints.</p>

          <h4>JWT Authentication (for dashboard/API management)</h4>
          <p>Use JWT tokens obtained from login for managing your account, templates, API keys, etc.</p>

          <div className="code-example">
            <h4>Example: Login to get JWT</h4>
            <pre><code>{`POST /auth/login
{
  "email": "user@example.com",
  "password": "password"
}

// Response includes JWT token
{
  "access_token": "jwt-token-here"
}`}</code></pre>
          </div>
        </section>

        {/* Templates */}
        <section className="docs-section">
          <h2>📧 Templates & Variables</h2>
          <p>Use templates to maintain consistent branding and easily update email content.</p>

          <h4>Creating Templates</h4>
          <p>In your SmartMail dashboard:</p>
          <ol>
            <li>Go to Templates → Create New</li>
            <li>Design your email with placeholders like &#123;&#123;OTP&#125;&#125;, &#123;&#123;USER_NAME&#125;&#125;</li>
            <li>Save the template</li>
          </ol>

          <h4>Using Variables</h4>
          <pre><code>{`{
  "variables": {
    "OTP": "123456",
    "USER_NAME": "John Doe",
    "COMPANY_NAME": "Your App"
  }
}`}</code></pre>

          <h4>Template Management API</h4>
          <pre><code>{`// Get all templates
GET /templates

// Create template
POST /templates
{
  "name": "Welcome Email",
  "subject": "Welcome to {{COMPANY_NAME}}",
  "designJson": {...},
  "html": "<p>Welcome {{USER_NAME}}!</p>",
  "variables": ["USER_NAME", "COMPANY_NAME"]
}

// Update template
PATCH /templates/:id

// Delete template
DELETE /templates/:id`}</code></pre>
        </section>

        {/* OTP Integration */}
        <section className="docs-section">
          <h2>🔢 OTP Integration Guide</h2>
          <p>Perfect for login, verification, and password reset flows.</p>

          <h4>Step-by-Step Integration</h4>

          <div className="integration-steps">
            <div className="integration-step">
              <h5>1. Generate OTP</h5>
              <pre><code>{`// Generate OTP in your backend
const otp = Math.floor(100000 + Math.random() * 900000).toString();

// Store for verification (with expiration)
await storeOtpForVerification(userId, otp, Date.now() + 5 * 60 * 1000);`}</code></pre>
            </div>

            <div className="integration-step">
              <h5>2. Send Email</h5>
              <pre><code>{`const response = await fetch('/mail/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    apiKey: 'your-api-key',
    recipient: user.email,
    templateId: 'otp-template-id', // optional
    subject: 'Your OTP Code',
    html: '<p>Your OTP is: {{OTP}}</p>', // optional if using template
    variables: {
      OTP: otp,
      USER_NAME: user.name
    },
    type: 'OTP'
  })
});`}</code></pre>
            </div>

            <div className="integration-step">
              <h5>3. Verify OTP</h5>
              <pre><code>{`// When user enters OTP
const isValid = await verifyOtp(userId, enteredOtp);
if (isValid) {
  // Complete login/verification
  await markUserAsVerified(userId);
}`}</code></pre>
            </div>
          </div>
        </section>

        {/* Error Handling */}
        <section className="docs-section">
          <h2>⚠️ Error Handling</h2>

          <h4>Common Error Responses</h4>
          <pre><code>{`{
  "statusCode": 400,
  "message": "Invalid or inactive API key",
  "error": "Bad Request"
}

{
  "statusCode": 403,
  "message": "Email limit exceeded. You have sent 150 emails this month out of 100 allowed.",
  "error": "Forbidden"
}

{
  "statusCode": 403,
  "message": "Your subscription has expired. Please renew your subscription.",
  "error": "Forbidden"
}

{
  "statusCode": 404,
  "message": "Template not found",
  "error": "Not Found"
}`}</code></pre>
        </section>

        {/* Rate Limits */}
        <section className="docs-section">
          <h2>⏱️ Rate Limits & Plans</h2>

          {loading ? (
            <div className="loading">Loading plans...</div>
          ) : (
            <div className="plans-table">
              <table>
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Monthly Emails</th>
                    <th>Templates</th>
                    <th>SMTP Configs</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((plan) => (
                    <tr key={plan.id}>
                      <td>{plan.name}</td>
                      <td>{plan.emailLimit === -1 ? 'Unlimited' : plan.emailLimit.toLocaleString()}</td>
                      <td>{plan.templatesLimit === -1 ? 'Unlimited' : plan.templatesLimit}</td>
                      <td>{plan.smtpLimit === -1 ? 'Unlimited' : plan.smtpLimit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* SDK */}
        <section className="docs-section">
          <h2>📦 SDK (Coming Soon)</h2>
          <p>Official SDKs for popular languages:</p>
          <ul>
            <li>📱 JavaScript/Node.js</li>
            <li>🐍 Python</li>
            <li>💎 Ruby</li>
            <li>☕ Java</li>
          </ul>

          <div className="code-example">
            <h4>Node.js Example</h4>
            <pre><code>{`const SmartMail = require('smartmail-sdk');

const client = new SmartMail({
  apiKey: 'your-api-key'
});

await client.sendEmail({
  recipient: 'user@example.com',
  templateId: 'template-id',
  variables: { OTP: '123456' }
});`}</code></pre>
          </div>
        </section>

        {/* Support */}
        <section className="docs-section">
          <h2>🆘 Support</h2>
          <p>Need help? We're here for you!</p>

          <div className="support-options">
            <div className="support-card">
              <h4>📧 Email Support</h4>
              <p>support@smartmail.io</p>
            </div>
            <div className="support-card">
              <h4>💬 Discord Community</h4>
              <p>Join our developer community</p>
            </div>
            <div className="support-card">
              <h4>📖 API Status</h4>
              <p>Check system status</p>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
