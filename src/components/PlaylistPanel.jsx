import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Play, Plus, Trash2, Music, ExternalLink } from 'lucide-react';
import ConnectedPlaylists from './ConnectedPlaylists';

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
        background: isOver ? 'rgba(102, 126, 234, 0.1)' : undefined,
        padding: '12px',
        borderRadius: '8px',
        marginBottom: '8px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        border: isSelected ? '2px solid #667eea' : '1px solid rgba(0, 0, 0, 0.1)',
        background: isSelected ? 'rgba(102, 126, 234, 0.05)' : 'white'
      }}
    >
      <div className="playlist-item-header" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px'
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="playlist-name" style={{
            fontSize: '14px',
            fontWeight: '500',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            marginBottom: '2px'
          }}>
            {playlist.name}
          </div>
          <div className="playlist-count" style={{
            fontSize: '11px',
            color: '#666',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            {playlist.videos.length} {playlist.videos.length === 1 ? 'track' : 'tracks'}
            {playlist.importedFrom === 'spotify' && (
              <span style={{
                background: '#1DB954',
                color: 'white',
                fontSize: '8px',
                padding: '1px 4px',
                borderRadius: '4px',
                fontWeight: '500'
              }}>
                SPOTIFY
              </span>
            )}
          </div>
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
            justifyContent: 'center',
            opacity: 0.7,
            transition: 'opacity 0.2s ease'
          }}
          onMouseEnter={(e) => e.target.style.opacity = '1'}
          onMouseLeave={(e) => e.target.style.opacity = '0.7'}
          title="Play playlist"
        >
          <Play size={16} />
        </button>
      </div>
      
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
  connectedAccounts = {},
  onImportConnectedPlaylist,
  children // This will be the mini player
}) => {
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [activeTab, setActiveTab] = useState('local'); // 'local' or 'connected'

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
      <div className="playlists-content">
        <div className="playlist-header">
          <h1 className="playlist-title">
            <Music size={24} style={{ marginRight: '8px' }} />
            Playlists
          </h1>
          
          <div className="create-playlist">
            <input
              type="text"
              placeholder="New playlist name..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button onClick={handleCreatePlaylist}>
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
          background: 'rgba(255, 255, 255, 0.95)'
        }}>
          <button
            onClick={() => setActiveTab('local')}
            style={{
              flex: 1,
              padding: '12px 16px',
              background: activeTab === 'local' ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
              border: 'none',
              borderBottom: activeTab === 'local' ? '2px solid #667eea' : 'none',
              color: activeTab === 'local' ? '#667eea' : '#666',
              fontWeight: activeTab === 'local' ? '600' : '500',
              cursor: 'pointer',
              fontSize: '14px',
              transition: 'all 0.2s ease'
            }}
          >
            My Playlists
          </button>
          <button
            onClick={() => setActiveTab('connected')}
            style={{
              flex: 1,
              padding: '12px 16px',
              background: activeTab === 'connected' ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
              border: 'none',
              borderBottom: activeTab === 'connected' ? '2px solid #667eea' : 'none',
              color: activeTab === 'connected' ? '#667eea' : '#666',
              fontWeight: activeTab === 'connected' ? '600' : '500',
              cursor: 'pointer',
              fontSize: '14px',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <ExternalLink size={14} />
            Connected
            {Object.values(connectedAccounts).filter(Boolean).length > 0 && (
              <span style={{
                background: '#22c55e',
                color: 'white',
                borderRadius: '50%',
                width: '16px',
                height: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: '600'
              }}>
                {Object.values(connectedAccounts).filter(Boolean).length}
              </span>
            )}
          </button>
        </div>
        
        <div className="playlists-list">
          {activeTab === 'local' ? (
            // Local Playlists Tab
            <>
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
                      💡 Pro Tip: Connect your music services!
                    </p>
                    <p style={{ fontSize: '11px', opacity: 0.8 }}>
                      Connect your YouTube and Spotify accounts to import playlists with one click.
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
            </>
          ) : (
            // Connected Playlists Tab
            <ConnectedPlaylists
              connectedAccounts={connectedAccounts}
              onImportPlaylist={onImportConnectedPlaylist}
            />
          )}
        </div>
      </div>

      {/* Mini Player Area - Fixed at bottom */}
      <div className="mini-player-area">
        {children}
      </div>
    </div>
  );
};

export default PlaylistPanel;
