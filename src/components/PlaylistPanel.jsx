import React, { useState } from 'react';
import { Play, Plus, Trash2, Music } from 'lucide-react';

const PlaylistPanel = ({
  playlists,
  selectedPlaylist,
  onCreatePlaylist,
  onSelectPlaylist,
  onPlayPlaylist,
  onRemoveVideo
}) => {
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const handleCreatePlaylist = (e) => {
    e.preventDefault();
    if (newPlaylistName.trim()) {
      onCreatePlaylist(newPlaylistName);
      setNewPlaylistName('');
    }
  };

  return (
    <div className="playlist-panel">
      <div className="playlist-header">
        <h1 className="playlist-title">
          <Music size={24} style={{ marginRight: '8px' }} />
          Playlists
        </h1>
        
        <form className="create-playlist" onSubmit={handleCreatePlaylist}>
          <input
            type="text"
            placeholder="New playlist name..."
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
          />
          <button type="submit">
            <Plus size={16} />
          </button>
        </form>
      </div>

      <div className="playlists-list">
        {playlists.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px 20px', 
            color: '#666',
            fontSize: '14px'
          }}>
            <Music size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No playlists yet</p>
            <p>Create your first playlist above!</p>
          </div>
        ) : (
          playlists.map((playlist) => (
            <div
              key={playlist.id}
              className={`playlist-item ${selectedPlaylist?.id === playlist.id ? 'active' : ''}`}
              onClick={() => onSelectPlaylist(playlist)}
            >
              <div className="playlist-item-header">
                <div>
                  <div className="playlist-name">{playlist.name}</div>
                  <div className="playlist-count">
                    {playlist.videos.length} video{playlist.videos.length !== 1 ? 's' : ''}
                  </div>
                </div>
                {playlist.videos.length > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayPlaylist(playlist.id);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'inherit',
                      cursor: 'pointer',
                      padding: '4px',
                      borderRadius: '4px',
                      transition: 'background-color 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                  >
                    <Play size={16} />
                  </button>
                )}
              </div>

              {playlist.videos.length > 0 && (
                <div className="playlist-videos">
                  {playlist.videos.map((video, index) => (
                    <div
                      key={video.id}
                      className="playlist-video"
                    >
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="playlist-video-thumbnail"
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ 
                          fontSize: '12px', 
                          fontWeight: '500',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {video.title}
                        </div>
                        <div style={{ fontSize: '10px', opacity: 0.7 }}>
                          {video.duration}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveVideo(playlist.id, video.id);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'inherit',
                          cursor: 'pointer',
                          padding: '2px',
                          borderRadius: '2px',
                          opacity: 0.6,
                          transition: 'opacity 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.opacity = 1}
                        onMouseLeave={(e) => e.target.style.opacity = 0.6}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PlaylistPanel;
