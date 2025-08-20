import React, { useState } from 'react';
import { Youtube, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import OAuthSetupGuide from './OAuthSetupGuide';

const AuthPrompt = ({ onAuthenticated, onSkip }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  const handleAuth = async () => {
    setIsLoading(true);
    setError('');

    try {
      const youtubeOAuth = (await import('../services/youtubeOAuth')).default;
      await youtubeOAuth.requestAuth();
      
      // Fetch user playlists after successful authentication
      const playlists = await youtubeOAuth.fetchUserPlaylists();
      onAuthenticated(playlists);
    } catch (err) {
      console.error('Authentication error:', err);
      
      // Provide more helpful error messages
      if (err.message.includes('Client ID is not configured') || err.message.includes('Missing required parameter client_id')) {
        setShowSetupGuide(true);
      } else {
        setError(err.message || 'Failed to authenticate with YouTube');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (showSetupGuide) {
    return <OAuthSetupGuide onClose={() => setShowSetupGuide(false)} />;
  }

  return (
    <div className="auth-prompt">
      <div className="auth-prompt-content">
        <div className="auth-prompt-icon">
          <Youtube size={64} color="#FF0000" />
        </div>
        
        <h2 className="auth-prompt-title">Connect Your YouTube Account</h2>
        
        <p className="auth-prompt-description">
          Authorize this app to access your YouTube playlists and import them automatically. 
          This will help you organize and manage your music more efficiently.
        </p>

        <div className="auth-prompt-features">
          <div className="auth-feature">
            <CheckCircle size={20} color="#10B981" />
            <span>Import your existing YouTube playlists</span>
          </div>
          <div className="auth-feature">
            <CheckCircle size={20} color="#10B981" />
            <span>Organize videos with drag-and-drop</span>
          </div>
          <div className="auth-feature">
            <CheckCircle size={20} color="#10B981" />
            <span>Create custom playlists</span>
          </div>
          <div className="auth-feature">
            <CheckCircle size={20} color="#10B981" />
            <span>All data stays on your device</span>
          </div>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <div className="auth-prompt-actions">
          <button
            onClick={handleAuth}
            disabled={isLoading}
            className="auth-button primary"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="spinner" />
                Connecting...
              </>
            ) : (
              <>
                <Youtube size={20} />
                Connect YouTube Account
              </>
            )}
          </button>
          
          <button
            onClick={onSkip}
            disabled={isLoading}
            className="auth-button secondary"
          >
            Skip for now
          </button>
        </div>

        <div className="auth-prompt-footer">
          <p>
            You can always connect your account later from the settings menu.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPrompt;
