import React, { useState, useRef, useEffect } from 'react';
import { Music, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { importSpotifyPlaylist, validateSpotifyPlaylistUrl } from '../services/spotifyPlaylistImporter';

const SpotifyPlaylistDropper = ({ onPlaylistImported, children }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const dropRef = useRef(null);

  useEffect(() => {
    const handleDragOver = (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      // Check if the dragged data contains a Spotify playlist URL
      if (e.dataTransfer.types.includes('text/uri-list') || e.dataTransfer.types.includes('text/plain')) {
        setIsDragOver(true);
      }
    };

    const handleDragLeave = (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      // Only set drag over to false if we're leaving the drop zone entirely
      if (!dropRef.current?.contains(e.relatedTarget)) {
        setIsDragOver(false);
      }
    };

    const handleDrop = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      try {
        // Get the dropped URL
        let url = '';
        if (e.dataTransfer.types.includes('text/uri-list')) {
          url = e.dataTransfer.getData('text/uri-list');
        } else if (e.dataTransfer.types.includes('text/plain')) {
          url = e.dataTransfer.getData('text/plain');
        }

        if (!url) {
          setImportStatus({
            type: 'error',
            message: 'No URL found in dropped data'
          });
          return;
        }

        // Validate the URL
        const validation = validateSpotifyPlaylistUrl(url);
        if (!validation.isValid) {
          setImportStatus({
            type: 'error',
            message: validation.error
          });
          return;
        }

        // Start importing
        setIsImporting(true);
        setImportStatus({
          type: 'info',
          message: 'Importing Spotify playlist...'
        });

        // Import the playlist
        const playlist = await importSpotifyPlaylist(url);
        
        // Call the callback with the imported playlist
        onPlaylistImported(playlist);
        
        setImportStatus({
          type: 'success',
          message: `Successfully imported "${playlist.name}" with ${playlist.videos.length} tracks`
        });

        // Clear success message after 3 seconds
        setTimeout(() => {
          setImportStatus(null);
        }, 3000);

      } catch (error) {
        console.error('Error importing playlist:', error);
        setImportStatus({
          type: 'error',
          message: error.message || 'Failed to import playlist'
        });
      } finally {
        setIsImporting(false);
      }
    };

    const element = dropRef.current;
    if (element) {
      element.addEventListener('dragover', handleDragOver);
      element.addEventListener('dragleave', handleDragLeave);
      element.addEventListener('drop', handleDrop);

      return () => {
        element.removeEventListener('dragover', handleDragOver);
        element.removeEventListener('dragleave', handleDragLeave);
        element.removeEventListener('drop', handleDrop);
      };
    }
  }, [onPlaylistImported]);

  return (
    <div
      ref={dropRef}
      className={`spotify-playlist-dropper ${isDragOver ? 'drag-over' : ''}`}
      style={{
        position: 'relative',
        minHeight: '100px',
        transition: 'all 0.2s ease'
      }}
    >
      {children}
      
      {/* Drag Overlay */}
      {isDragOver && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(102, 126, 234, 0.1)',
            border: '2px dashed #667eea',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            pointerEvents: 'none'
          }}
        >
          <div style={{ textAlign: 'center', color: '#667eea' }}>
            <Music size={32} style={{ marginBottom: '8px' }} />
            <div style={{ fontWeight: '500' }}>Drop Spotify Playlist Here</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>
              We'll convert it to YouTube videos
            </div>
          </div>
        </div>
      )}

      {/* Import Status */}
      {importStatus && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: importStatus.type === 'error' ? '#fee' : 
                       importStatus.type === 'success' ? '#efe' : '#eef',
            border: `1px solid ${
              importStatus.type === 'error' ? '#fcc' : 
              importStatus.type === 'success' ? '#cfc' : '#ccf'
            }`,
            borderRadius: '8px',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 1001,
            maxWidth: '400px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}
        >
          {isImporting ? (
            <Loader size={16} className="animate-spin" />
          ) : importStatus.type === 'success' ? (
            <CheckCircle size={16} style={{ color: '#22c55e' }} />
          ) : importStatus.type === 'error' ? (
            <AlertCircle size={16} style={{ color: '#ef4444' }} />
          ) : (
            <Music size={16} style={{ color: '#667eea' }} />
          )}
          <span style={{ fontSize: '14px' }}>{importStatus.message}</span>
        </div>
      )}
    </div>
  );
};

export default SpotifyPlaylistDropper;
