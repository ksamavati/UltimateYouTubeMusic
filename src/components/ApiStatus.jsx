import React from 'react';
import { AlertCircle, CheckCircle, ExternalLink } from 'lucide-react';
import { isApiKeyConfigured } from '../services/youtubeApi';

const ApiStatus = () => {
  const configured = isApiKeyConfigured();

  if (configured) {
    return (
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: 'rgba(34, 197, 94, 0.9)',
        color: 'white',
        padding: '12px 16px',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        zIndex: 1000,
        backdropFilter: 'blur(10px)'
      }}>
        <CheckCircle size={16} />
        YouTube API Connected
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      background: 'rgba(245, 158, 11, 0.9)',
      color: 'white',
      padding: '12px 16px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      zIndex: 1000,
      backdropFilter: 'blur(10px)',
      maxWidth: '300px'
    }}>
      <AlertCircle size={16} />
      <div>
        <div style={{ fontWeight: '600', marginBottom: '4px' }}>
          Using Demo Data
        </div>
        <div style={{ fontSize: '12px', opacity: 0.9 }}>
          <a 
            href="https://console.cloud.google.com/apis/credentials" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ 
              color: 'inherit', 
              textDecoration: 'underline',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            Get YouTube API Key
            <ExternalLink size={12} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiStatus;
