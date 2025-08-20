import React from 'react';
import { Settings, ExternalLink, Copy, CheckCircle } from 'lucide-react';

const OAuthSetupGuide = ({ onClose }) => {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="oauth-setup-guide">
      <div className="oauth-setup-content">
        <div className="oauth-setup-header">
          <Settings size={32} color="#667eea" />
          <h2>YouTube OAuth Setup Required</h2>
          <p>To connect your YouTube account, you need to configure OAuth credentials.</p>
        </div>

        <div className="oauth-setup-steps">
          <h3>Step-by-Step Setup:</h3>
          
          <div className="setup-step">
            <div className="step-number">1</div>
            <div className="step-content">
              <h4>Create Google Cloud Project</h4>
              <p>Go to the Google Cloud Console and create a new project or select an existing one.</p>
              <a 
                href="https://console.cloud.google.com/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="setup-link"
              >
                <ExternalLink size={16} />
                Open Google Cloud Console
              </a>
            </div>
          </div>

          <div className="setup-step">
            <div className="step-number">2</div>
            <div className="step-content">
              <h4>Enable YouTube Data API</h4>
              <p>In your project, enable the YouTube Data API v3.</p>
              <a 
                href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="setup-link"
              >
                <ExternalLink size={16} />
                Enable YouTube Data API
              </a>
            </div>
          </div>

          <div className="setup-step">
            <div className="step-number">3</div>
            <div className="step-content">
              <h4>Create OAuth 2.0 Credentials</h4>
              <p>Create OAuth 2.0 Client ID credentials for a web application.</p>
              <a 
                href="https://console.cloud.google.com/apis/credentials" 
                target="_blank" 
                rel="noopener noreferrer"
                className="setup-link"
              >
                <ExternalLink size={16} />
                Create OAuth Credentials
              </a>
            </div>
          </div>

          <div className="setup-step">
            <div className="step-number">4</div>
            <div className="step-content">
              <h4>Configure Authorized Origins</h4>
              <p>Add these URLs to your OAuth credentials:</p>
              <div className="url-list">
                <div className="url-item">
                  <span>Authorized JavaScript origins:</span>
                  <div className="url-with-copy">
                    <code>http://localhost:3000</code>
                    <button 
                      onClick={() => copyToClipboard('http://localhost:3000')}
                      className="copy-button"
                    >
                      {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
                <div className="url-item">
                  <span>Authorized redirect URIs:</span>
                  <div className="url-with-copy">
                    <code>http://localhost:3000</code>
                    <button 
                      onClick={() => copyToClipboard('http://localhost:3000')}
                      className="copy-button"
                    >
                      {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="setup-step">
            <div className="step-number">5</div>
            <div className="step-content">
              <h4>Add to Environment File</h4>
              <p>Create a <code>.env</code> file in your project root and add your Client ID:</p>
              <div className="env-example">
                <div className="env-line">
                  <code>VITE_GOOGLE_CLIENT_ID=your_client_id_here</code>
                  <button 
                    onClick={() => copyToClipboard('VITE_GOOGLE_CLIENT_ID=your_client_id_here')}
                    className="copy-button"
                  >
                    {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="setup-step">
            <div className="step-number">6</div>
            <div className="step-content">
              <h4>Restart Development Server</h4>
              <p>Stop and restart your development server for the changes to take effect.</p>
            </div>
          </div>
        </div>

        <div className="oauth-setup-actions">
          <button onClick={onClose} className="setup-button primary">
            Got it, I'll set it up
          </button>
          <button onClick={onClose} className="setup-button secondary">
            Skip for now
          </button>
        </div>

        <div className="oauth-setup-footer">
          <p>
            <strong>Need help?</strong> Check the{' '}
            <a 
              href="https://developers.google.com/identity/protocols/oauth2/javascript-implicit-flow" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              Google OAuth documentation
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OAuthSetupGuide;
