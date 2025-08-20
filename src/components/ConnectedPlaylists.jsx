import React, { useState, useEffect } from 'react';
import { Youtube, Music, Download, ExternalLink, RefreshCw } from 'lucide-react';

const ConnectedPlaylists = ({ connectedAccounts, onImportPlaylist }) => {
  const [playlists, setPlaylists] = useState({
    youtube: [],
    spotify: []
  });
  const [loading, setLoading] = useState({
    youtube: false,
    spotify: false
  });

  // Mock data for demonstration
  const mockPlaylists = {
    youtube: [
      {
        id: 'yt1',
        name: 'My Favorite Music Videos',
        description: 'A collection of my favorite music videos',
        videoCount: 45,
        thumbnail: 'https://picsum.photos/300/180?random=1',
        url: 'https://youtube.com/playlist?list=PL1234567890'
      },
      {
        id: 'yt2',
        name: 'Chill Vibes',
        description: 'Relaxing music for studying and working',
        videoCount: 23,
        thumbnail: 'https://picsum.photos/300/180?random=2',
        url: 'https://youtube.com/playlist?list=PL0987654321'
      },
      {
        id: 'yt3',
        name: 'Workout Mix',
        description: 'High energy tracks for your workout',
        videoCount: 67,
        thumbnail: 'https://picsum.photos/300/180?random=3',
        url: 'https://youtube.com/playlist?list=PL1122334455'
      }
    ],
    spotify: [
      {
        id: 'sp1',
        name: 'Discover Weekly',
        description: 'Your weekly mixtape of fresh music',
        trackCount: 30,
        thumbnail: 'https://picsum.photos/300/180?random=4',
        url: 'https://open.spotify.com/playlist/37i9dQZEVXcJZyENOWUFo7'
      },
      {
        id: 'sp2',
        name: 'Liked Songs',
        description: 'All your liked songs in one place',
        trackCount: 156,
        thumbnail: 'https://picsum.photos/300/180?random=5',
        url: 'https://open.spotify.com/playlist/37i9dQZEVXcJZyENOWUFo8'
      },
      {
        id: 'sp3',
        name: 'Road Trip Mix',
        description: 'Perfect tunes for the open road',
        trackCount: 89,
        thumbnail: 'https://picsum.photos/300/180?random=6',
        url: 'https://open.spotify.com/playlist/37i9dQZEVXcJZyENOWUFo9'
      }
    ]
  };

  useEffect(() => {
    // Load playlists for connected accounts
    Object.keys(connectedAccounts).forEach(service => {
      if (connectedAccounts[service]) {
        loadPlaylists(service);
      }
    });
  }, [connectedAccounts]);

  const loadPlaylists = async (service) => {
    setLoading(prev => ({ ...prev, [service]: true }));
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setPlaylists(prev => ({
      ...prev,
      [service]: mockPlaylists[service] || []
    }));
    
    setLoading(prev => ({ ...prev, [service]: false }));
  };

  const handleImport = async (playlist, service) => {
    try {
      // Simulate import process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Call the parent callback
      if (onImportPlaylist) {
        onImportPlaylist(playlist, service);
      }
    } catch (error) {
      console.error('Error importing playlist:', error);
    }
  };

  const getServiceIcon = (service) => {
    switch (service) {
      case 'youtube':
        return Youtube;
      case 'spotify':
        return Music;
      default:
        return Music;
    }
  };

  const getServiceColor = (service) => {
    switch (service) {
      case 'youtube':
        return '#FF0000';
      case 'spotify':
        return '#1DB954';
      default:
        return '#666';
    }
  };

  const getConnectedServices = () => {
    return Object.keys(connectedAccounts).filter(service => connectedAccounts[service]);
  };

  if (getConnectedServices().length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '40px 20px',
        color: '#666'
      }}>
        <Music size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
        <h3 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>
          No Connected Accounts
        </h3>
        <p style={{ margin: 0, fontSize: '14px' }}>
          Connect your music services to import playlists
        </p>
      </div>
    );
  }

  return (
    <div>
      {getConnectedServices().map(service => {
        const IconComponent = getServiceIcon(service);
        const serviceColor = getServiceColor(service);
        const servicePlaylists = playlists[service] || [];
        const isLoading = loading[service];

        return (
          <div key={service} style={{ marginBottom: '32px' }}>
            {/* Service Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '16px',
              padding: '12px 16px',
              background: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '8px',
              border: `1px solid ${serviceColor}20`
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                background: serviceColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <IconComponent size={16} />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{
                  margin: 0,
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#333',
                  textTransform: 'capitalize'
                }}>
                  {service === 'youtube' ? 'YouTube' : service === 'spotify' ? 'Spotify' : service}
                </h3>
                <p style={{
                  margin: 0,
                  fontSize: '12px',
                  color: '#666'
                }}>
                  {servicePlaylists.length} playlists available
                </p>
              </div>
              <button
                onClick={() => loadPlaylists(service)}
                disabled={isLoading}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  padding: '8px',
                  borderRadius: '4px',
                  color: serviceColor,
                  opacity: isLoading ? 0.5 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Refresh playlists"
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              </button>
            </div>

            {/* Playlists Grid */}
            {isLoading ? (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                padding: '40px',
                color: '#666'
              }}>
                <RefreshCw size={24} className="animate-spin" style={{ marginRight: '8px' }} />
                Loading playlists...
              </div>
            ) : servicePlaylists.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '20px',
                color: '#666',
                fontSize: '14px'
              }}>
                No playlists found
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '16px'
              }}>
                {servicePlaylists.map(playlist => (
                  <div
                    key={playlist.id}
                    style={{
                      background: 'white',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
                    }}
                  >
                    {/* Thumbnail */}
                    <div style={{
                      width: '100%',
                      height: '120px',
                      background: `url(${playlist.thumbnail})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      position: 'relative'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        background: 'rgba(0, 0, 0, 0.7)',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '500'
                      }}>
                        {playlist.videoCount || playlist.trackCount} tracks
                      </div>
                    </div>

                    {/* Content */}
                    <div style={{ padding: '16px' }}>
                      <h4 style={{
                        margin: '0 0 4px 0',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#333',
                        lineHeight: '1.3'
                      }}>
                        {playlist.name}
                      </h4>
                      <p style={{
                        margin: '0 0 12px 0',
                        fontSize: '12px',
                        color: '#666',
                        lineHeight: '1.4'
                      }}>
                        {playlist.description}
                      </p>

                      {/* Actions */}
                      <div style={{
                        display: 'flex',
                        gap: '8px'
                      }}>
                        <button
                          onClick={() => handleImport(playlist, service)}
                          style={{
                            flex: 1,
                            background: serviceColor,
                            color: 'white',
                            border: 'none',
                            padding: '8px 12px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                            transition: 'opacity 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.opacity = '0.9';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.opacity = '1';
                          }}
                        >
                          <Download size={12} />
                          Import
                        </button>
                        <button
                          onClick={() => window.open(playlist.url, '_blank')}
                          style={{
                            background: 'none',
                            border: `1px solid ${serviceColor}`,
                            color: serviceColor,
                            padding: '8px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = serviceColor;
                            e.target.style.color = 'white';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = 'none';
                            e.target.style.color = serviceColor;
                          }}
                          title="Open in original service"
                        >
                          <ExternalLink size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ConnectedPlaylists;
