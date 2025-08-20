import React, { useState } from 'react';
import { Settings, Youtube, Music, Apple, ShoppingBag, X, CheckCircle } from 'lucide-react';

const ConnectAccounts = ({ onAccountsConnected }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [connectedAccounts, setConnectedAccounts] = useState({
    youtube: false,
    spotify: false,
    appleMusic: false,
    amazonMusic: false
  });

  const services = [
    {
      id: 'youtube',
      name: 'YouTube',
      icon: Youtube,
      color: '#FF0000',
      description: 'Import your YouTube playlists and search for videos',
      connected: connectedAccounts.youtube
    },
    {
      id: 'spotify',
      name: 'Spotify',
      icon: Music,
      color: '#1DB954',
      description: 'Import Spotify playlists and find song metadata',
      connected: connectedAccounts.spotify
    },
    {
      id: 'appleMusic',
      name: 'Apple Music',
      icon: Apple,
      color: '#FA243C',
      description: 'Import Apple Music playlists (coming soon)',
      connected: connectedAccounts.appleMusic,
      comingSoon: true
    },
    {
      id: 'amazonMusic',
      name: 'Amazon Music',
      icon: ShoppingBag,
      color: '#FF9900',
      description: 'Import Amazon Music playlists (coming soon)',
      connected: connectedAccounts.amazonMusic,
      comingSoon: true
    }
  ];

  const handleConnect = async (serviceId) => {
    // Simulate connection process
    setIsOpen(false);
    
    // Update connected status
    setConnectedAccounts(prev => ({
      ...prev,
      [serviceId]: true
    }));

    // Call the parent callback
    if (onAccountsConnected) {
      onAccountsConnected(serviceId);
    }
  };

  const getConnectedCount = () => {
    return Object.values(connectedAccounts).filter(Boolean).length;
  };

  return (
    <>
      {/* Connect Accounts Button */}
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: 'rgba(255, 255, 255, 0.95)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          borderRadius: '12px',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          backdropFilter: 'blur(10px)',
          zIndex: 100,
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = 'translateY(-2px)';
          e.target.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.15)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
        }}
      >
        <Settings size={16} />
        <span style={{ fontSize: '14px', fontWeight: '500' }}>
          Connect Accounts
        </span>
        {getConnectedCount() > 0 && (
          <div style={{
            background: '#22c55e',
            color: 'white',
            borderRadius: '50%',
            width: '20px',
            height: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            fontWeight: '600'
          }}>
            {getConnectedCount()}
          </div>
        )}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setIsOpen(false)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: '32px',
              maxWidth: '600px',
              width: '100%',
              maxHeight: '80vh',
              overflow: 'auto',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '8px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              <X size={20} />
            </button>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <h2 style={{
                fontSize: '28px',
                fontWeight: '700',
                color: '#333',
                margin: '0 0 8px 0'
              }}>
                Connect Your Music Services
              </h2>
              <p style={{
                fontSize: '16px',
                color: '#666',
                margin: 0,
                lineHeight: '1.5'
              }}>
                Link your accounts to import playlists and enhance your music experience
              </p>
            </div>

            {/* Services Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '16px',
              marginBottom: '24px'
            }}>
              {services.map((service) => {
                const IconComponent = service.icon;
                return (
                  <div
                    key={service.id}
                    style={{
                      border: `2px solid ${service.connected ? '#22c55e' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      padding: '20px',
                      background: service.connected ? 'rgba(34, 197, 94, 0.05)' : 'white',
                      transition: 'all 0.2s ease',
                      cursor: service.comingSoon ? 'not-allowed' : 'pointer',
                      opacity: service.comingSoon ? 0.6 : 1
                    }}
                    onClick={() => !service.comingSoon && handleConnect(service.id)}
                    onMouseEnter={(e) => {
                      if (!service.comingSoon) {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '12px'
                    }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '8px',
                        background: service.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                      }}>
                        <IconComponent size={20} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{
                          fontSize: '16px',
                          fontWeight: '600',
                          color: '#333',
                          margin: '0 0 4px 0',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          {service.name}
                          {service.connected && (
                            <CheckCircle size={16} style={{ color: '#22c55e' }} />
                          )}
                          {service.comingSoon && (
                            <span style={{
                              fontSize: '10px',
                              background: '#f59e0b',
                              color: 'white',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontWeight: '500'
                            }}>
                              SOON
                            </span>
                          )}
                        </h3>
                        <p style={{
                          fontSize: '14px',
                          color: '#666',
                          margin: 0,
                          lineHeight: '1.4'
                        }}>
                          {service.description}
                        </p>
                      </div>
                    </div>

                    {service.comingSoon ? (
                      <div style={{
                        fontSize: '12px',
                        color: '#999',
                        fontStyle: 'italic'
                      }}>
                        Coming soon...
                      </div>
                    ) : service.connected ? (
                      <div style={{
                        fontSize: '12px',
                        color: '#22c55e',
                        fontWeight: '500'
                      }}>
                        ✓ Connected
                      </div>
                    ) : (
                      <div style={{
                        fontSize: '12px',
                        color: service.color,
                        fontWeight: '500'
                      }}>
                        Click to connect
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div style={{
              textAlign: 'center',
              padding: '16px',
              background: '#f8f9fa',
              borderRadius: '8px',
              fontSize: '14px',
              color: '#666'
            }}>
              <p style={{ margin: '0 0 8px 0' }}>
                <strong>Connected accounts:</strong> {getConnectedCount()} of {services.length}
              </p>
              <p style={{ margin: 0, fontSize: '12px' }}>
                Your account data is secure and only used to import your playlists
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ConnectAccounts;
