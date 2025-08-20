// YouTube Data API v3 service
// You'll need to get an API key from: https://console.cloud.google.com/apis/credentials

import { searchTracks } from './spotifyApi.js';

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

// Helper function to format duration from ISO 8601 format
const formatDuration = (duration) => {
  if (!duration) return 'Unknown';
  
  const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
  if (!match) return 'Unknown';
  
  const hours = (match[1] || '').replace('H', '');
  const minutes = (match[2] || '').replace('M', '');
  const seconds = (match[3] || '').replace('S', '');
  
  let result = '';
  if (hours) result += `${hours}:`;
  result += `${minutes.padStart(2, '0')}:`;
  result += seconds.padStart(2, '0');
  
  return result;
};

// Search for videos
export const searchVideos = async (query, maxResults = 20) => {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    throw new Error('YouTube API key not configured. Please add VITE_YOUTUBE_API_KEY to your .env file');
  }

  try {
    // First, search for videos
    const searchResponse = await fetch(
      `${BASE_URL}/search?part=snippet&maxResults=${maxResults}&q=${encodeURIComponent(query)}&type=video&key=${API_KEY}`
    );

    if (!searchResponse.ok) {
      throw new Error(`Search failed: ${searchResponse.status}`);
    }

    const searchData = await searchResponse.json();
    
    if (!searchData.items || searchData.items.length === 0) {
      return [];
    }

    // Get video IDs for detailed information
    const videoIds = searchData.items.map(item => item.id.videoId).join(',');
    
    // Get detailed video information including duration
    const videoResponse = await fetch(
      `${BASE_URL}/videos?part=snippet,contentDetails,statistics&id=${videoIds}&key=${API_KEY}`
    );

    if (!videoResponse.ok) {
      throw new Error(`Video details failed: ${videoResponse.status}`);
    }

    const videoData = await videoResponse.json();
    
    // Combine search results with detailed video information
    const videos = await Promise.all(videoData.items.map(async (item) => {
      // Try to find Spotify track for this video title
      let spotifyTrack = null;
      try {
        spotifyTrack = await searchTracks(item.snippet.title);
      } catch (error) {
        console.warn(`Failed to find Spotify track for "${item.snippet.title}":`, error);
      }

      return {
        id: item.id,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        duration: formatDuration(item.contentDetails.duration),
        thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
        videoId: item.id,
        publishedAt: item.snippet.publishedAt,
        viewCount: item.statistics?.viewCount || '0',
        description: item.snippet.description,
        spotifyTrack: spotifyTrack
      };
    }));

    return videos;
  } catch (error) {
    console.error('YouTube API Error:', error);
    throw error;
  }
};

// Get video details by ID
export const getVideoDetails = async (videoId) => {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    throw new Error('YouTube API key not configured');
  }

  try {
    const response = await fetch(
      `${BASE_URL}/videos?part=snippet,contentDetails,statistics&id=${videoId}&key=${API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`Failed to get video details: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.items || data.items.length === 0) {
      throw new Error('Video not found');
    }

    const item = data.items[0];
    return {
      id: item.id,
      title: item.snippet.title,
      channel: item.snippet.channelTitle,
      duration: formatDuration(item.contentDetails.duration),
      thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
      videoId: item.id,
      publishedAt: item.snippet.publishedAt,
      viewCount: item.statistics?.viewCount || '0',
      description: item.snippet.description
    };
  } catch (error) {
    console.error('Error getting video details:', error);
    throw error;
  }
};

// Check if API key is configured
export const isApiKeyConfigured = () => {
  return API_KEY && API_KEY !== 'YOUR_API_KEY_HERE';
};
