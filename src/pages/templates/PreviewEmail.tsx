import { useEffect, useState } from 'react';
import { useTemplate } from './TemplateContext';
import '../../styles/preview-email.css';

export default function PreviewEmail({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { getHtml } = useTemplate();
  const [html, setHtml] = useState('');

  useEffect(() => {
    const generatedHTML = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Email Preview</title>
        <style>
          body {
            background-color: #f5f7fa;
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #333;
          }
          .preview-container {
            background: #ffffff;
            border-radius: 10px;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
          }
        </style>
      </head>
      <body>
        <div class="preview-container">
          ${getHtml()}
        </div>
      </body>
      </html>
    `;

    setHtml(generatedHTML);
  }, [getHtml]);

  if (!isOpen) return null;

  return (
    <div className="preview-modal">
      <div className="preview-content">
        <div className="preview-header">
          <h3>Email Preview</h3>
          <button className="btn-outline small" onClick={onClose}>Close</button>
        </div>

        <iframe
          className="preview-frame"
          srcDoc={html}
          title="Email Preview"
        />
      </div>
    </div>
  );
}
