import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Play, Plus, Trash2, Music } from 'lucide-react';

// Droppable playlist item component
const DroppablePlaylistItem = ({ 
  playlist, 
  isSelected, 
  onSelect, 
  onPlay, 
  onViewPlaylist,
  onRemoveVideo,
  onAddVideo 
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `playlist-${playlist.id}`,
    data: { type: 'playlist', playlistId: playlist.id }
  });

  const isImportedFromSpotify = playlist.importedFrom === 'spotify';

  return (
    <div
      ref={setNodeRef}
      className={`playlist-item ${isSelected ? 'active' : ''} ${isOver ? 'drag-over' : ''} ${isImportedFromSpotify ? 'imported-from-spotify' : ''}`}
      onClick={() => onViewPlaylist(playlist)}
      style={{
        border: isOver ? '2px dashed #667eea' : 'none',
        background: isOver ? 'rgba(102, 126, 234, 0.1)' : undefined
      }}
    >
      <div className="playlist-item-header">
        <div>
          <div className="playlist-name">{playlist.name}</div>
          <div className="playlist-count">{playlist.videos.length} videos</div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPlay(playlist.id);
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            padding: '4px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Play playlist"
        >
          <Play size={16} />
        </button>
      </div>
      
      {playlist.videos.length > 0 && (
        <div className="playlist-videos">
          {playlist.videos.map(video => (
            <div key={video.id} className="playlist-video">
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
                  {video.channel}
                </div>
                {video.spotifyTrack && (
                  <div className="spotify-track-info">
                    <span className="spotify-icon"></span>
                    {video.spotifyTrack.artist}
                  </div>
                )}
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
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Remove video"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
      
      {isOver && (
        <div style={{
          padding: '8px',
          textAlign: 'center',
          fontSize: '12px',
          color: '#667eea',
          fontWeight: '500',
          background: 'rgba(102, 126, 234, 0.1)',
          borderTop: '1px solid rgba(102, 126, 234, 0.2)'
        }}>
          Drop video here to add to playlist
        </div>
      )}
    </div>
  );
};

const PlaylistPanel = ({
  playlists,
  selectedPlaylist,
  onCreatePlaylist,
  onSelectPlaylist,
  onPlayPlaylist,
  onViewPlaylist,
  onRemoveVideo,
  onAddVideo,
  children // This will be the mini player
}) => {
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      onCreatePlaylist(newPlaylistName.trim());
      setNewPlaylistName('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleCreatePlaylist();
    }
  };

  return (
    <div className="playlist-panel">
      <div className="playlist-header">
        <h1 className="playlist-title">
          <Music size={24} style={{ marginRight: '8px' }} />
          Playlists
        </h1>
        
        <div className="create-playlist">
          <input
            type="text"
            placeholder="Spotify/Youtube URL or New Playlist Name"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button onClick={handleCreatePlaylist}>
            <Plus size={16} />
          </button>
        </div>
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
            <p style={{ fontSize: '12px', marginTop: '8px' }}>
              Create a playlist to get started!
            </p>
            <div style={{ 
              marginTop: '20px', 
              padding: '16px', 
              background: 'rgba(102, 126, 234, 0.1)', 
              borderRadius: '8px',
              border: '1px solid rgba(102, 126, 234, 0.2)'
            }}>
              <p style={{ fontSize: '12px', marginBottom: '8px', fontWeight: '500' }}>
                💡 Pro Tip: Drag & drop Spotify playlists here!
              </p>
              <p style={{ fontSize: '11px', opacity: 0.8 }}>
                Copy a Spotify playlist URL and drag it from your browser's address bar into this panel.
              </p>
            </div>
          </div>
        ) : (
          playlists.map(playlist => (
            <DroppablePlaylistItem
              key={playlist.id}
              playlist={playlist}
              isSelected={selectedPlaylist?.id === playlist.id}
              onSelect={onSelectPlaylist}
              onPlay={onPlayPlaylist}
              onViewPlaylist={onViewPlaylist}
              onRemoveVideo={onRemoveVideo}
              onAddVideo={onAddVideo}
            />
          ))
        )}
      </div>

      {/* Mini Player Area */}
      <div className="mini-player-area">
        {children}
      </div>
    </div>
  );
};

export default PlaylistPanel;
