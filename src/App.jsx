import React, { useState, useEffect } from 'react';
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import PlaylistPanel from './components/PlaylistPanel';
import SearchBox from './components/SearchBox';
import VideoGrid from './components/VideoGrid';
import Player from './components/Player';
import ApiStatus from './components/ApiStatus';
import { Search, Play, Plus } from 'lucide-react';
import { searchVideos, isApiKeyConfigured } from './services/youtubeApi';

function App() {
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Load playlists from localStorage on component mount
  useEffect(() => {
    const savedPlaylists = localStorage.getItem('youtube-playlists');
    if (savedPlaylists) {
      setPlaylists(JSON.parse(savedPlaylists));
    }
  }, []);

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
  };

  // Handle drag end event
  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (!over) return;
    
    // Check if we're dropping a video onto a playlist
    if (active.id.startsWith('video-') && over.id.startsWith('playlist-')) {
      const videoId = active.id.replace('video-', '');
      const playlistId = over.id.replace('playlist-', '');
      
      // Find the video in search results
      const video = searchResults.find(v => v.id === videoId);
      if (video) {
        addVideoToPlaylist(playlistId, video);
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

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="app">
        <ApiStatus />
        <PlaylistPanel
          playlists={playlists}
          selectedPlaylist={selectedPlaylist}
          onCreatePlaylist={createPlaylist}
          onSelectPlaylist={setSelectedPlaylist}
          onPlayPlaylist={playPlaylist}
          onRemoveVideo={removeVideoFromPlaylist}
          onAddVideo={addVideoToPlaylist}
        />
        
        <div className="main-content">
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
        </div>
      </div>
    </DndContext>
  );
}

export default App;
