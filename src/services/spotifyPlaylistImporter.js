import { extractPlaylistId, getPlaylistTracks, isSpotifyPlaylistUrl } from './spotifyApi';
import { searchVideos, isApiKeyConfigured } from './youtubeApi';

// Import a Spotify playlist and convert tracks to YouTube videos
export const importSpotifyPlaylist = async (spotifyUrl) => {
  try {
    // Validate URL
    if (!isSpotifyPlaylistUrl(spotifyUrl)) {
      throw new Error('Invalid Spotify playlist URL');
    }

    // Extract playlist ID
    const playlistId = extractPlaylistId(spotifyUrl);
    if (!playlistId) {
      throw new Error('Could not extract playlist ID from URL');
    }

    // Fetch playlist data from Spotify
    const playlistData = await getPlaylistTracks(playlistId);
    
    // Convert tracks to YouTube videos
    const videos = await convertTracksToVideos(playlistData.tracks);
    
    return {
      id: Date.now().toString(),
      name: playlistData.name,
      description: playlistData.description,
      videos: videos,
      spotifyUrl: playlistData.spotifyUrl,
      spotifyImage: playlistData.image,
      importedFrom: 'spotify',
      originalPlaylistId: playlistId
    };
  } catch (error) {
    console.error('Error importing Spotify playlist:', error);
    throw error;
  }
};

// Convert Spotify tracks to YouTube videos
const convertTracksToVideos = async (tracks) => {
  const videos = [];
  const failedTracks = [];
  
  // Process tracks in batches to avoid overwhelming the API
  const batchSize = 5;
  for (let i = 0; i < tracks.length; i += batchSize) {
    const batch = tracks.slice(i, i + batchSize);
    
    // Process batch concurrently
    const batchPromises = batch.map(async (track, index) => {
      try {
        const video = await searchTrackOnYouTube(track);
        if (video) {
          return {
            ...video,
            spotifyTrack: track, // Keep reference to original track data
            originalIndex: i + index
          };
        } else {
          failedTracks.push(track);
          return null;
        }
      } catch (error) {
        console.error(`Failed to search for track "${track.name}":`, error);
        failedTracks.push(track);
        return null;
      }
    });
    
    const batchResults = await Promise.all(batchPromises);
    videos.push(...batchResults.filter(video => video !== null));
    
    // Add a small delay between batches to be respectful to the API
    if (i + batchSize < tracks.length) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  // Log failed tracks for debugging
  if (failedTracks.length > 0) {
    console.warn('Failed to find YouTube videos for tracks:', failedTracks);
  }
  
  return videos;
};

// Search for a specific track on YouTube
const searchTrackOnYouTube = async (track) => {
  try {
    // Create search query: "Song Title - Artist"
    const searchQuery = `${track.name} - ${track.artist}`;
    
    // Check if YouTube API is configured
    if (!isApiKeyConfigured()) {
      // Return mock video data for demo purposes
      return createMockVideo(track, searchQuery);
    }
    
    // Search YouTube for the track
    const results = await searchVideos(searchQuery, 1);
    
    if (results && results.length > 0) {
      const video = results[0];
      return {
        ...video,
        spotifyTrack: track,
        searchQuery: searchQuery
      };
    }
    
    return null;
  } catch (error) {
    console.error(`Error searching for track "${track.name}":`, error);
    return null;
  }
};

// Create mock video data for demo purposes when YouTube API is not configured
const createMockVideo = (track, searchQuery) => {
  return {
    id: `mock-${track.id}`,
    title: track.name,
    channel: track.artist,
    duration: track.duration,
    thumbnail: track.albumArt || 'https://picsum.photos/300/180?random=' + Math.floor(Math.random() * 1000),
    videoId: 'dQw4w9WgXcQ', // Rick Roll as fallback
    spotifyTrack: track,
    searchQuery: searchQuery,
    isMock: true
  };
};

// Validate if a URL is a valid Spotify playlist URL
export const validateSpotifyPlaylistUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return { isValid: false, error: 'Invalid URL format' };
  }
  
  if (!isSpotifyPlaylistUrl(url)) {
    return { isValid: false, error: 'Not a Spotify playlist URL' };
  }
  
  const playlistId = extractPlaylistId(url);
  if (!playlistId) {
    return { isValid: false, error: 'Could not extract playlist ID' };
  }
  
  return { isValid: true, playlistId };
};
