import { Link } from 'react-router-dom';

export default function FreeTrial() {
  return (
    <section className="free-trial container">
      <div className="free-trial-content">
        <div className="free-trial-text">
          <h2>Free trial</h2>
          <h3>Start sending email with SmartMailSender for free</h3>
          <p>Sign up for a free trial to experience SmartMailSender's reliable, scalable email delivery.</p>
          <div className="free-trial-buttons">
            <Link to="/register" className="btn-primary">Start for free</Link>
            <Link to="/pricing" className="btn-secondary">View pricing</Link>
          </div>
        </div>
        <div className="free-trial-image">
          <img
            src="https://sendgrid.com/content/dam/sendgrid/global/en/1_homepage/illo-start-sending-email-with-SendGrid.png/_jcr_content/renditions/compressed-original.webp"
            alt="Start sending email illustration"
          />
        </div>
      </div>
    </section>
  );
}
