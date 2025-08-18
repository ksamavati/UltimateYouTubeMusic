import React from 'react';
import { Plus } from 'lucide-react';

const VideoGrid = ({ videos, playlists, onAddToPlaylist }) => {
  if (videos.length === 0) {
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '60px 20px', 
        color: '#666',
        fontSize: '16px'
      }}>
        <p>Search for videos to get started!</p>
        <p style={{ fontSize: '14px', marginTop: '8px' }}>
          Try searching for "music", "guitar", "piano", etc.
        </p>
      </div>
    );
  }

  return (
    <div className="video-grid">
      {videos.map((video, index) => (
        <div
          key={video.id}
          className="video-card"
        >
          <img
            src={video.thumbnail}
            alt={video.title}
            className="video-thumbnail"
          />
          <div className="video-info">
            <h3 className="video-title">{video.title}</h3>
            <p className="video-channel">{video.channel}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <p className="video-duration">{video.duration}</p>
              {video.viewCount && (
                <p style={{ fontSize: '12px', color: '#999' }}>
                  {parseInt(video.viewCount).toLocaleString()} views
                </p>
              )}
            </div>
            
            {playlists.length > 0 && (
              <div style={{ marginTop: '12px' }}>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      onAddToPlaylist(e.target.value, video);
                      e.target.value = '';
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #e1e5e9',
                    borderRadius: '6px',
                    fontSize: '14px',
                    background: 'white'
                  }}
                >
                  <option value="">Add to playlist...</option>
                  {playlists.map(playlist => (
                    <option key={playlist.id} value={playlist.id}>
                      {playlist.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default VideoGrid;
