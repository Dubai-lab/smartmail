import '../styles/footer.css';
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-row">
        <nav className="footer-links">
          <a id="docs" href="/docs">Docs</a>
          <a href="/support">Support</a>
          <a href="/blog" target='_blank'>Blog</a>
          <a href="/terms">Terms</a>
        </nav>
        <p>© {new Date().getFullYear()} SmartMail</p>
      </div>
    </footer>
  );
}
