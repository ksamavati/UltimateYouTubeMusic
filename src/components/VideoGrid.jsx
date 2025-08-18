import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Plus } from 'lucide-react';

// Draggable video card component
const DraggableVideoCard = ({ video, playlists, onAddToPlaylist }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `video-${video.id}`,
    data: video
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    cursor: isDragging ? 'grabbing' : 'grab'
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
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
          <div className="add-to-playlist">
            <select
              onChange={(e) => {
                if (e.target.value) {
                  onAddToPlaylist(e.target.value, video);
                  e.target.value = '';
                }
              }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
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
  );
};

const VideoGrid = ({ videos, playlists, onAddToPlaylist }) => {
  if (videos.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
        <p>No videos found. Try searching for something!</p>
      </div>
    );
  }

  return (
    <div className="video-grid">
      {videos.map(video => (
        <DraggableVideoCard
          key={video.id}
          video={video}
          playlists={playlists}
          onAddToPlaylist={onAddToPlaylist}
        />
      ))}
    </div>
  );
};

export default VideoGrid;
