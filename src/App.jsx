import React, { useState, useEffect } from 'react';
import { DndContext } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import PlaylistPanel from './components/PlaylistPanel';
import SearchBox from './components/SearchBox';
import VideoGrid from './components/VideoGrid';
import PlaylistView from './components/PlaylistView';
import Player from './components/Player';
import ApiStatus from './components/ApiStatus';
import AuthPrompt from './components/AuthPrompt';
import SpotifyPlaylistDropper from './components/SpotifyPlaylistDropper';
import { Search, Play, Plus } from 'lucide-react';
import { searchVideos, isApiKeyConfigured } from './services/youtubeApi';
import youtubeOAuth from './services/youtubeOAuth';

function App() {
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [viewingPlaylist, setViewingPlaylist] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load playlists from localStorage on component mount
  useEffect(() => {
    const savedPlaylists = localStorage.getItem('youtube-playlists');
    if (savedPlaylists) {
      setPlaylists(JSON.parse(savedPlaylists));
    }
    
    // Check if user is already authenticated
    checkAuthStatus();
  }, []);

  // Check authentication status on mount
  const checkAuthStatus = async () => {
    try {
      await youtubeOAuth.initialize();
      if (youtubeOAuth.isAuthenticated()) {
        setIsAuthenticated(true);
      } else {
        setShowAuthPrompt(true);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setShowAuthPrompt(true);
    }
  };

  // Save playlists to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('youtube-playlists', JSON.stringify(playlists));
  }, [playlists]);

  const createPlaylist = (name) => {
    if (!name.trim()) return;
    
    const newPlaylist = {
      id: Date.now().toString(),
      name: name.trim(),
      videos: []
    };
    
    setPlaylists([...playlists, newPlaylist]);
  };

  const handleSpotifyPlaylistImported = (importedPlaylist) => {
    // Add the imported playlist to the list
    setPlaylists([...playlists, importedPlaylist]);
    
    // Optionally select the newly imported playlist
    setSelectedPlaylist(importedPlaylist);
  };

  const addVideoToPlaylist = (playlistId, video) => {
    setPlaylists(playlists.map(playlist => {
      if (playlist.id === playlistId) {
        return {
          ...playlist,
          videos: [...playlist.videos, video]
        };
      }
      return playlist;
    }));

    // If this playlist is currently playing, update the selected playlist
    if (selectedPlaylist && selectedPlaylist.id === playlistId) {
      setSelectedPlaylist(prev => ({
        ...prev,
        videos: [...prev.videos, video]
      }));
      
      // If the playlist was empty and we're not playing, start playing
      if (selectedPlaylist.videos.length === 0 && !isPlaying) {
        setCurrentVideoIndex(0);
        setIsPlaying(true);
      }
    }
  };

  const removeVideoFromPlaylist = (playlistId, videoId) => {
    setPlaylists(playlists.map(playlist => {
      if (playlist.id === playlistId) {
        return {
          ...playlist,
          videos: playlist.videos.filter(video => video.id !== videoId)
        };
      }
      return playlist;
    }));
    
    // Also update viewing playlist if it's the same
    if (viewingPlaylist && viewingPlaylist.id === playlistId) {
      setViewingPlaylist(prev => ({
        ...prev,
        videos: prev.videos.filter(video => video.id !== videoId)
      }));
    }

    // If this playlist is currently playing, update the selected playlist and adjust current video index
    if (selectedPlaylist && selectedPlaylist.id === playlistId) {
      const updatedPlaylist = {
        ...selectedPlaylist,
        videos: selectedPlaylist.videos.filter(video => video.id !== videoId)
      };
      setSelectedPlaylist(updatedPlaylist);
      
      // Adjust current video index if the removed video was before or at the current index
      const removedVideoIndex = selectedPlaylist.videos.findIndex(video => video.id === videoId);
      if (removedVideoIndex !== -1) {
        if (removedVideoIndex < currentVideoIndex) {
          // If we removed a video before the current one, shift the index back
          setCurrentVideoIndex(Math.max(0, currentVideoIndex - 1));
        } else if (removedVideoIndex === currentVideoIndex) {
          // If we removed the currently playing video, move to the next one or stop
          if (currentVideoIndex >= updatedPlaylist.videos.length) {
            // If we're at the end, go to the last video or stop if empty
            if (updatedPlaylist.videos.length > 0) {
              setCurrentVideoIndex(updatedPlaylist.videos.length - 1);
            } else {
              setIsPlaying(false);
              setCurrentVideoIndex(0);
            }
          }
          // If we're not at the end, stay at the same index (next video will be there)
        }
      }
      
      // If playlist becomes empty, stop playing
      if (updatedPlaylist.videos.length === 0) {
        setIsPlaying(false);
        setCurrentVideoIndex(0);
      }
    }
  };

  const reorderPlaylistVideos = (sourceIndex, targetIndex) => {
    const newVideos = [...viewingPlaylist.videos];
    const [movedVideo] = newVideos.splice(sourceIndex, 1);
    newVideos.splice(targetIndex, 0, movedVideo);
    
    const updatedPlaylist = { ...viewingPlaylist, videos: newVideos };
    setViewingPlaylist(updatedPlaylist);
    
    // Also update the main playlists state
    setPlaylists(playlists.map(playlist => 
      playlist.id === viewingPlaylist.id ? updatedPlaylist : playlist
    ));

    // If this playlist is currently playing, update the selected playlist and adjust current video index
    if (selectedPlaylist && selectedPlaylist.id === viewingPlaylist.id) {
      setSelectedPlaylist(updatedPlaylist);
      
      // Adjust current video index if the currently playing video was moved
      // Find the video that was at the current index before reordering
      const currentVideoId = selectedPlaylist.videos[currentVideoIndex]?.id;
      if (currentVideoId) {
        // Find the new index of the current video after reordering
        const newIndex = updatedPlaylist.videos.findIndex(video => video.id === currentVideoId);
        if (newIndex !== -1) {
          setCurrentVideoIndex(newIndex);
        } else {
          // If the current video was somehow removed, reset to 0
          setCurrentVideoIndex(0);
        }
      }
    }
  };

  const viewPlaylist = (playlist) => {
    setViewingPlaylist(playlist);
  };

  const backToSearch = () => {
    setViewingPlaylist(null);
  };

  // Handle successful authentication
  const handleAuthenticated = async (youtubePlaylists) => {
    setIsAuthenticated(true);
    setShowAuthPrompt(false);
    
    // Convert YouTube playlists to our format and merge with existing playlists
    const convertedPlaylists = youtubePlaylists.map(playlist => ({
      id: playlist.id,
      name: playlist.name,
      videos: playlist.videos || [],
      isYouTubePlaylist: true,
      youtubeId: playlist.id
    }));
    
    // Merge with existing playlists, avoiding duplicates
    const existingIds = new Set(playlists.map(p => p.id));
    const newPlaylists = convertedPlaylists.filter(p => !existingIds.has(p.id));
    
    if (newPlaylists.length > 0) {
      setPlaylists(prev => [...prev, ...newPlaylists]);
    }
  };

  // Handle skip authentication
  const handleSkipAuth = () => {
    setShowAuthPrompt(false);
    setIsAuthenticated(true);
  };

  // Handle drag end event
  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (!over) return;
    
    // Check if we're dropping a video from search results onto a playlist
    if (active.id.startsWith('video-') && over.id.startsWith('playlist-')) {
      const videoId = active.id.replace('video-', '');
      const playlistId = over.id.replace('playlist-', '');
      
      // Find the video in search results
      const video = searchResults.find(v => v.id === videoId);
      if (video) {
        addVideoToPlaylist(playlistId, video);
      }
    }
    
    // Check if we're dropping a playlist video onto another playlist (copy)
    if (active.id.startsWith('playlist-video-') && over.id.startsWith('playlist-')) {
      const [videoId, index] = active.id.replace('playlist-video-', '').split('-');
      const playlistId = over.id.replace('playlist-', '');
      
      // Find the video in the viewing playlist
      if (viewingPlaylist) {
        const video = viewingPlaylist.videos.find(v => v.id === videoId);
        if (video) {
          addVideoToPlaylist(playlistId, video);
        }
      }
    }
    
    // Check if we're reordering videos within the same playlist
    if (active.id.startsWith('playlist-video-') && over.id.startsWith('playlist-video-')) {
      const [activeVideoId, activeIndex] = active.id.replace('playlist-video-', '').split('-');
      const [overVideoId, overIndex] = over.id.replace('playlist-video-', '').split('-');
      
      if (viewingPlaylist && activeVideoId !== overVideoId) {
        const sourceIndex = parseInt(activeIndex);
        const targetIndex = parseInt(overIndex);
        
        if (sourceIndex !== targetIndex) {
          reorderPlaylistVideos(sourceIndex, targetIndex);
        }
      }
    }
  };

  const playPlaylist = (playlistId) => {
    const playlist = playlists.find(p => p.id === playlistId);
    if (playlist && playlist.videos.length > 0) {
      setSelectedPlaylist(playlist);
      setCurrentVideoIndex(0);
      setIsPlaying(true);
    }
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const playNextVideo = () => {
    if (selectedPlaylist && currentVideoIndex < selectedPlaylist.videos.length - 1) {
      setCurrentVideoIndex(currentVideoIndex + 1);
    } else {
      setIsPlaying(false);
      setCurrentVideoIndex(0);
    }
  };

  const playPreviousVideo = () => {
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex(currentVideoIndex - 1);
    }
  };

  const handleSearchVideos = async (query) => {
    if (!query.trim()) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      // Check if API key is configured
      if (!isApiKeyConfigured()) {
        // Fallback to mock data if API key is not configured
        const mockResults = [
          {
            id: '1',
            title: 'Amazing Music Video',
            channel: 'Music Channel',
            duration: '3:45',
            thumbnail: 'https://picsum.photos/300/180?random=1',
            videoId: 'dQw4w9WgXcQ'
          },
          {
            id: '2',
            title: 'Epic Guitar Solo',
            channel: 'Guitar Master',
            duration: '5:20',
            thumbnail: 'https://picsum.photos/300/180?random=2',
            videoId: '9bZkp7q19f0'
          },
          {
            id: '3',
            title: 'Chill Lo-Fi Beats',
            channel: 'Lo-Fi Radio',
            duration: '2:30',
            thumbnail: 'https://picsum.photos/300/180?random=3',
            videoId: 'jfKfPfyJRdk'
          },
          {
            id: '4',
            title: 'Classical Symphony',
            channel: 'Classical Music',
            duration: '8:15',
            thumbnail: 'https://picsum.photos/300/180?random=4',
            videoId: 'y6120QOlsfU'
          },
          {
            id: '5',
            title: 'Jazz Improvisation',
            channel: 'Jazz Club',
            duration: '4:50',
            thumbnail: 'https://picsum.photos/300/180?random=5',
            videoId: 'kOkQ4T5WO9E'
          },
          {
            id: '6',
            title: 'Electronic Dance Music',
            channel: 'EDM World',
            duration: '6:30',
            thumbnail: 'https://picsum.photos/300/180?random=6',
            videoId: 'CQYELiTtUs8'
          }
        ];
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setSearchResults(mockResults);
        setError('Using demo data. Add your YouTube API key to enable real search.');
        return;
      }
      
      // Use real YouTube API
      const results = await searchVideos(query, 20);
      setSearchResults(results);
      
      if (results.length === 0) {
        setError('No videos found for your search. Try different keywords.');
      }
    } catch (err) {
      console.error('Search error:', err);
      if (err.message.includes('API key')) {
        setError('YouTube API key not configured. Using demo data.');
        // Fallback to mock data
        handleSearchVideos(query);
      } else if (err.message.includes('quota')) {
        setError('YouTube API quota exceeded. Please try again later.');
      } else {
        setError('Failed to search videos. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Show auth prompt if not authenticated
  if (showAuthPrompt) {
    return (
      <div className="app">
        <AuthPrompt
          onAuthenticated={handleAuthenticated}
          onSkip={handleSkipAuth}
        />
      </div>
    );
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="app">
        <ApiStatus />
        <SpotifyPlaylistDropper onPlaylistImported={handleSpotifyPlaylistImported}>
          <PlaylistPanel
            playlists={playlists}
            selectedPlaylist={selectedPlaylist}
            onCreatePlaylist={createPlaylist}
            onSelectPlaylist={setSelectedPlaylist}
            onPlayPlaylist={playPlaylist}
            onViewPlaylist={viewPlaylist}
            onRemoveVideo={removeVideoFromPlaylist}
            onAddVideo={addVideoToPlaylist}
          >
            {selectedPlaylist && (
              <Player
                playlist={selectedPlaylist}
                currentVideoIndex={currentVideoIndex}
                isPlaying={isPlaying}
                onPlayNext={playNextVideo}
                onPlayPrevious={playPreviousVideo}
                onStop={() => setIsPlaying(false)}
                onTogglePlayPause={togglePlayPause}
              />
            )}
          </PlaylistPanel>
        </SpotifyPlaylistDropper>
        
        <div className="main-content">
          {!viewingPlaylist && (
            <>
              <SearchBox
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                onSearch={handleSearchVideos}
                isLoading={isLoading}
              />
              
              <div className="search-results">
                {error && <div className="error">{error}</div>}
                
                {isLoading ? (
                  <div className="loading">Searching for videos...</div>
                ) : (
                  <VideoGrid
                    videos={searchResults}
                    playlists={playlists}
                    onAddToPlaylist={addVideoToPlaylist}
                  />
                )}
              </div>
            </>
          )}
          
          {viewingPlaylist && (
            <PlaylistView
              playlist={viewingPlaylist}
              onBack={backToSearch}
              onRemoveVideo={(videoId) => removeVideoFromPlaylist(viewingPlaylist.id, videoId)}
              onReorderVideos={reorderPlaylistVideos}
              onAddToPlaylist={addVideoToPlaylist}
              playlists={playlists}
            />
          )}
        </div>
      </div>
    </DndContext>
  );
}

export default App;
