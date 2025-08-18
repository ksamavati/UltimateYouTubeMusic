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
  const iframeRef = useRef(null);
  const [player, setPlayer] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const currentVideo = playlist.videos[currentVideoIndex];

  // Load YouTube iframe API
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    window.onYouTubeIframeAPIReady = () => {
      console.log('YouTube iframe API ready');
    };
  }, []);

  // Initialize player when video changes
  useEffect(() => {
    if (!currentVideo || !window.YT) return;

    const initializePlayer = () => {
      if (player) {
        player.destroy();
      }

      const newPlayer = new window.YT.Player(playerRef.current, {
        height: '360',
        width: '640',
        videoId: currentVideo.videoId,
        playerVars: {
          autoplay: isPlaying ? 1 : 0,
          controls: 1,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          iv_load_policy: 3,
          fs: 1,
          cc_load_policy: 0,
          mute: isMuted ? 1 : 0
        },
        events: {
          onReady: (event) => {
            console.log('Player ready');
            if (isPlaying) {
              event.target.playVideo();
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
          }
        }
      });

      setPlayer(newPlayer);
    };

    // Wait for API to be ready
    if (window.YT && window.YT.Player) {
      initializePlayer();
    } else {
      const checkAPI = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(checkAPI);
          initializePlayer();
        }
      }, 100);
    }

    return () => {
      if (player) {
        player.destroy();
      }
    };
  }, [currentVideo, isPlaying, isMuted]);

  // Handle play/pause
  useEffect(() => {
    if (!player) return;

    if (isPlaying) {
      player.playVideo();
    } else {
      player.pauseVideo();
    }
  }, [isPlaying, player]);

  // Handle mute/unmute
  const toggleMute = () => {
    if (!player) return;
    
    if (isMuted) {
      player.unMute();
      setIsMuted(false);
    } else {
      player.mute();
      setIsMuted(true);
    }
  };

  if (!currentVideo) {
    return (
      <div className="player-container">
        <div className="player-placeholder">
          No video selected
        </div>
      </div>
    );
  }

  return (
    <div className="player-container">
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ marginBottom: '8px', fontSize: '20px' }}>
          {playlist.name}
        </h2>
        <p style={{ opacity: 0.8, fontSize: '14px' }}>
          {currentVideoIndex + 1} of {playlist.videos.length} videos
        </p>
      </div>

      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        gap: '20px'
      }}>
        {/* YouTube Player */}
        <div style={{ 
          position: 'relative',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
        }}>
          <div 
            ref={playerRef}
            style={{
              width: '640px',
              height: '360px',
              maxWidth: '100%',
              maxHeight: '50vh'
            }}
          />
          
          {/* Player Controls Overlay */}
          <div style={{
            position: 'absolute',
            bottom: '10px',
            right: '10px',
            display: 'flex',
            gap: '8px'
          }}>
            <button
              onClick={toggleMute}
              style={{
                background: 'rgba(0, 0, 0, 0.7)',
                border: 'none',
                color: 'white',
                padding: '8px',
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>

        {/* Video Info */}
        <div style={{ textAlign: 'center', maxWidth: '640px' }}>
          <h3 style={{ marginBottom: '8px', fontSize: '18px', color: 'white' }}>
            {currentVideo.title}
          </h3>
          <p style={{ opacity: 0.8, marginBottom: '16px', color: 'rgba(255, 255, 255, 0.8)' }}>
            {currentVideo.channel} • {currentVideo.duration}
            {currentVideo.viewCount && ` • ${parseInt(currentVideo.viewCount).toLocaleString()} views`}
          </p>
        </div>
        
        {/* Navigation Controls */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
          <button
            className="play-button"
            onClick={onPlayPrevious}
            disabled={currentVideoIndex === 0}
          >
            <SkipBack size={16} />
          </button>
          
          <button
            className="play-button"
            onClick={onTogglePlayPause}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          
          <button
            className="play-button"
            onClick={onPlayNext}
            disabled={currentVideoIndex === playlist.videos.length - 1}
          >
            <SkipForward size={16} />
          </button>
        </div>
      </div>

      {/* Up Next Section */}
      <div style={{ marginTop: '30px' }}>
        <h4 style={{ marginBottom: '12px', fontSize: '16px', color: 'white' }}>Up Next:</h4>
        <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
          {playlist.videos.slice(currentVideoIndex + 1).map((video, index) => (
            <div
              key={video.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.1)',
                marginBottom: '8px',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
            >
              <img
                src={video.thumbnail}
                alt={video.title}
                style={{
                  width: '60px',
                  height: '45px',
                  objectFit: 'cover',
                  borderRadius: '4px'
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  color: 'white'
                }}>
                  {video.title}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.7, color: 'rgba(255, 255, 255, 0.8)' }}>
                  {video.channel} • {video.duration}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Player;
