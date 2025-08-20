import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipForward, SkipBack, Square, Volume2, VolumeX } from 'lucide-react';

const Player = ({
  playlist,
  currentVideoIndex,
  isPlaying,
  onPlayNext,
  onPlayPrevious,
  onStop,
  onTogglePlayPause
}) => {
  const playerRef = useRef(null);
  const [player, setPlayer] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [apiReady, setApiReady] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  
  // Ensure currentVideoIndex is within bounds
  const safeVideoIndex = Math.max(0, Math.min(currentVideoIndex, playlist.videos.length - 1));
  const currentVideo = playlist.videos[safeVideoIndex];

  // Reset player state when playlist changes significantly
  useEffect(() => {
    if (player && typeof player.destroy === 'function') {
      player.destroy();
      setPlayer(null);
      setPlayerReady(false);
    }
  }, [playlist.id, playlist.videos.length]);

  // Handle currentVideoIndex changes (e.g., when playlist is reordered)
  useEffect(() => {
    // If the current video index changed due to playlist modifications,
    // we need to reset the player to load the new video
    if (player && typeof player.destroy === 'function') {
      player.destroy();
      setPlayer(null);
      setPlayerReady(false);
    }
  }, [currentVideoIndex]);

  // Track if playlist was recently modified
  const [isPlaylistUpdating, setIsPlaylistUpdating] = useState(false);
  
  useEffect(() => {
    if (playlist.videos.length > 0) {
      setIsPlaylistUpdating(true);
      const timer = setTimeout(() => setIsPlaylistUpdating(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [playlist.videos.length, playlist.id]);

  // Load YouTube iframe API
  useEffect(() => {
    // Check if API is already loaded
    if (window.YT && window.YT.Player) {
      setApiReady(true);
      return;
    }

    // Load the API if not already loaded
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    // Set up the callback for when API is ready
    window.onYouTubeIframeAPIReady = () => {
      console.log('YouTube iframe API ready');
      setApiReady(true);
    };

    // Cleanup
    return () => {
      if (window.onYouTubeIframeAPIReady) {
        delete window.onYouTubeIframeAPIReady;
      }
    };
  }, []);

  // Initialize player when video changes and API is ready
  useEffect(() => {
    if (!currentVideo || !apiReady) return;

    const initializePlayer = () => {
      // Destroy existing player if it exists
      if (player && typeof player.destroy === 'function') {
        player.destroy();
      }

      try {
        const newPlayer = new window.YT.Player(playerRef.current, {
          height: '120',
          width: '200',
          videoId: currentVideo.videoId,
          playerVars: {
            autoplay: isPlaying ? 1 : 0,
            controls: 1,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            iv_load_policy: 3,
            fs: 0,
            cc_load_policy: 0,
            mute: isMuted ? 1 : 0
          },
          events: {
            onReady: (event) => {
              console.log('Player ready');
              setPlayerReady(true);
              if (isPlaying) {
                try {
                  event.target.playVideo();
                } catch (error) {
                  console.error('Error playing video:', error);
                }
              }
            },
            onStateChange: (event) => {
              // Auto-play next video when current one ends
              if (event.data === window.YT.PlayerState.ENDED) {
                onPlayNext();
              }
            },
            onError: (event) => {
              console.error('YouTube player error:', event.data);
              setPlayerReady(false);
            }
          }
        });

        setPlayer(newPlayer);
        setPlayerReady(false); // Reset until onReady is called
      } catch (error) {
        console.error('Error creating YouTube player:', error);
        setPlayerReady(false);
      }
    };

    // Small delay to ensure DOM element is ready
    const timer = setTimeout(initializePlayer, 100);

    return () => {
      clearTimeout(timer);
      if (player && typeof player.destroy === 'function') {
        player.destroy();
      }
    };
  }, [currentVideo, apiReady, isPlaying, isMuted]);

  // Handle play/pause
  useEffect(() => {
    if (!player || !playerReady) return;

    try {
      if (isPlaying) {
        if (typeof player.playVideo === 'function') {
          player.playVideo();
        }
      } else {
        if (typeof player.pauseVideo === 'function') {
          player.pauseVideo();
        }
      }
    } catch (error) {
      console.error('Error controlling player:', error);
    }
  }, [isPlaying, player, playerReady]);

  // Handle mute/unmute
  const toggleMute = () => {
    if (!player || !playerReady) return;
    
    try {
      if (isMuted) {
        if (typeof player.unMute === 'function') {
          player.unMute();
          setIsMuted(false);
        }
      } else {
        if (typeof player.mute === 'function') {
          player.mute();
          setIsMuted(true);
        }
      }
    } catch (error) {
      console.error('Error toggling mute:', error);
    }
  };

  if (!currentVideo) {
    return (
      <div className="mini-player">
        <div className="player-header">
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px', color: '#333' }}>
            Now Playing
          </h3>
          <p style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
            No videos in playlist
          </p>
        </div>
        <div style={{ 
          padding: '20px', 
          textAlign: 'center', 
          color: '#666',
          fontSize: '12px'
        }}>
          Add videos to this playlist to start playing
        </div>
      </div>
    );
  }

  return (
    <div className="mini-player">
      <div className="player-header">
        <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px', color: '#333' }}>
          Now Playing
          {isPlaylistUpdating && (
            <span style={{ 
              fontSize: '10px', 
              color: '#007bff', 
              marginLeft: '8px',
              animation: 'pulse 1s infinite'
            }}>
              Updating...
            </span>
          )}
        </h3>
        <p style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
          {safeVideoIndex + 1} of {playlist.videos.length}
        </p>
      </div>

      {/* Mini YouTube Player */}
      <div style={{ 
        position: 'relative',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        marginBottom: '12px'
      }}>
        <div 
          ref={playerRef}
          style={{
            width: '200px',
            height: '120px',
            maxWidth: '100%'
          }}
        />
        
        {/* Loading indicator */}
        {!playerReady && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '12px'
          }}>
            Loading...
          </div>
        )}
      </div>

      {/* Video Info */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ 
          fontSize: '13px', 
          fontWeight: '500', 
          color: '#333',
          marginBottom: '4px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {currentVideo.title}
        </div>
        <div style={{ fontSize: '11px', color: '#666' }}>
          {currentVideo.channel}
        </div>
      </div>
      
      {/* Mini Controls */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
        <button
          className="mini-control-button"
          onClick={onPlayPrevious}
          disabled={safeVideoIndex === 0}
          title="Previous"
        >
          <SkipBack size={14} />
        </button>
        
        <button
          className="mini-control-button"
          onClick={onTogglePlayPause}
          disabled={!playerReady}
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </button>
        
        <button
          className="mini-control-button"
          onClick={onPlayNext}
          disabled={safeVideoIndex === playlist.videos.length - 1}
          title="Next"
        >
          <SkipForward size={14} />
        </button>
      </div>

      {/* Volume Control */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={toggleMute}
          className="mini-control-button"
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>
      </div>
    </div>
  );
};

export default Player;
