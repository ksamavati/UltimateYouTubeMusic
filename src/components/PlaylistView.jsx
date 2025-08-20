import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Trash2, ArrowLeft } from 'lucide-react';

// Draggable playlist video item
const DraggablePlaylistVideo = ({ video, index, onRemove, playlists, onAddToPlaylist }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({
    id: `playlist-video-${video.id}-${index}`,
    data: { video, sourceIndex: index }
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    ...(isDragging && { willChange: 'transform' })
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="playlist-view-video"
      data-dragging={isDragging}
    >
      <div className="playlist-video-number">{index + 1}</div>
      <img
        src={video.thumbnail}
        alt={video.title}
        className="playlist-video-thumbnail"
      />
      <div className="playlist-video-info">
        {video.spotifyTrack ? (
          <>
            <h4 className="playlist-video-title" style={{ color: '#1DB954', marginBottom: '4px' }}>
              {video.spotifyTrack.name}
            </h4>
            <p className="playlist-video-channel" style={{ color: '#1DB954', marginBottom: '4px' }}>
              {video.spotifyTrack.artist}
            </p>
            <p className="playlist-video-duration">{video.spotifyTrack.duration}</p>
          </>
        ) : (
          <>
            <h4 className="playlist-video-title">{video.title}</h4>
            <p className="playlist-video-channel">{video.channel}</p>
            <p className="playlist-video-duration">{video.duration}</p>
          </>
        )}
      </div>
      <div className="playlist-video-actions">
        {playlists.length > 1 && (
          <select
            onChange={(e) => {
              if (e.target.value) {
                onAddToPlaylist(e.target.value, video);
                e.target.value = '';
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="playlist-video-select"
          >
            <option value="">Copy to...</option>
            {playlists.map(playlist => (
              <option key={playlist.id} value={playlist.id}>
                {playlist.name}
              </option>
            ))}
          </select>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(video.id);
          }}
          className="playlist-video-remove"
          title="Remove from playlist"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

// Droppable container for reordering
const DroppablePlaylistContainer = ({ children, playlistId }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `playlist-container-${playlistId}`,
    data: { type: 'playlist-container', playlistId }
  });

  return (
    <div
      ref={setNodeRef}
      className={`playlist-view-container ${isOver ? 'drag-over' : ''}`}
    >
      {children}
    </div>
  );
};

const PlaylistView = ({ playlist, onBack, onRemoveVideo, onReorderVideos, onAddToPlaylist, playlists }) => {
  if (!playlist) return null;

  return (
    <div className="playlist-view">
      <div className="playlist-view-header">
        <button onClick={onBack} className="back-button">
          <ArrowLeft size={20} />
          Back to Search
        </button>
        <h2 className="playlist-view-title">{playlist.name}</h2>
        <div className="playlist-view-count">
          {playlist.videos.length} {playlist.videos.length === 1 ? 'video' : 'videos'}
        </div>
      </div>

      <DroppablePlaylistContainer playlistId={playlist.id}>
        <SortableContext 
          items={playlist.videos.map((video, index) => `playlist-video-${video.id}-${index}`)}
          strategy={verticalListSortingStrategy}
        >
          <div className="playlist-videos-list">
            {playlist.videos.length === 0 ? (
              <div className="empty-playlist">
                <p>This playlist is empty</p>
                <p>Go back to search and add some videos!</p>
              </div>
            ) : (
              playlist.videos.map((video, index) => (
                <DraggablePlaylistVideo
                  key={`${video.id}-${index}`}
                  video={video}
                  index={index}
                  onRemove={onRemoveVideo}
                  playlists={playlists}
                  onAddToPlaylist={onAddToPlaylist}
                />
              ))
            )}
          </div>
        </SortableContext>
      </DroppablePlaylistContainer>
    </div>
  );
};

export default PlaylistView;
