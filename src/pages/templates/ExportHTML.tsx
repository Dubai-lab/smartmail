import { useState } from 'react';
import { useTemplate } from './TemplateContext';
import '../../styles/export-html.css';

export default function ExportHTML({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { getHtml } = useTemplate();
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Generate complete HTML from the blocks using the centralized getHtml method
  const htmlOutput = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SmartMail Template Export</title>
  </head>
  <body style="background-color:#f4f4f4;font-family:Arial, sans-serif;padding:20px;">
    ${getHtml()}
  </body>
  </html>
  `;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(htmlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="export-modal">
      <div className="export-content">
        <h3>Export HTML</h3>
        <p className="hint">Below is the generated HTML of your email template:</p>

        <textarea
          className="code-box"
          readOnly
          value={htmlOutput.trim()}
        />

        <div className="actions">
          <button onClick={copyToClipboard} className="btn">
            {copied ? 'Copied!' : 'Copy to Clipboard'}
          </button>
          <button onClick={onClose} className="btn-outline">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
