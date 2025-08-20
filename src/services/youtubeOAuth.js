// YouTube OAuth Configuration
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
const SCOPES = [
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/youtube.force-ssl'
];

// Debug logging
console.log('OAuth Configuration:', {
  CLIENT_ID: CLIENT_ID ? 'Set' : 'Missing',
  API_KEY: API_KEY ? 'Set' : 'Missing',
  env: import.meta.env.MODE
});

class YouTubeOAuth {
  constructor() {
    this.accessToken = null;
    this.isInitialized = false;
  }

  // Initialize the Google OAuth client
  async initialize() {
    if (this.isInitialized) return;
    
    // Load the Google Identity Services library
    if (typeof google === 'undefined') {
      await this.loadGoogleScript();
    }
    
    this.isInitialized = true;
  }

  loadGoogleScript() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  // Request user authorization using a simpler approach
  async requestAuth() {
    await this.initialize();

    if (!CLIENT_ID) {
      throw new Error('Google OAuth Client ID is not configured. Please add VITE_GOOGLE_CLIENT_ID to your .env file.');
    }

    return new Promise((resolve, reject) => {
      if (this.accessToken) {
        resolve(this.accessToken);
        return;
      }

      // Use a simpler OAuth flow with popup
      const redirectUri = `http://localhost:3000/oauth-callback.html`;
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${encodeURIComponent(CLIENT_ID)}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&scope=${encodeURIComponent(SCOPES.join(' '))}` +
        `&response_type=token` +
        `&prompt=consent`;

      // Open popup for OAuth
      const popup = window.open(authUrl, 'youtube-oauth', 
        'width=500,height=600,scrollbars=yes,resizable=yes');

      // Listen for the redirect with the access token
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          reject(new Error('Authentication was cancelled'));
        }
      }, 1000);

      // Listen for the message from the popup
      const messageListener = (event) => {
        if (event.origin !== window.location.origin) return;
        
        if (event.data.type === 'OAUTH_SUCCESS') {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageListener);
          popup.close();
          
          this.accessToken = event.data.access_token;
          resolve(this.accessToken);
        } else if (event.data.type === 'OAUTH_ERROR') {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageListener);
          popup.close();
          reject(new Error(event.data.error));
        }
      };

      window.addEventListener('message', messageListener);
    });
  }

  // Check if user is already authenticated
  isAuthenticated() {
    return !!this.accessToken;
  }

  // Get the current access token
  getAccessToken() {
    return this.accessToken;
  }

  // Sign out the user
  signOut() {
    this.accessToken = null;
  }

  // Fetch user's YouTube playlists
  async fetchUserPlaylists() {
    if (!this.accessToken) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/playlists?part=snippet,contentDetails&mine=true&maxResults=50&access_token=${this.accessToken}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.items.map(playlist => ({
        id: playlist.id,
        name: playlist.snippet.title,
        description: playlist.snippet.description,
        thumbnail: playlist.snippet.thumbnails?.default?.url,
        videoCount: playlist.contentDetails.itemCount,
        videos: [] // We'll fetch videos separately if needed
      }));
    } catch (error) {
      console.error('Error fetching playlists:', error);
      throw error;
    }
  }

  // Fetch videos from a specific playlist
  async fetchPlaylistVideos(playlistId) {
    if (!this.accessToken) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${playlistId}&maxResults=50&access_token=${this.accessToken}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.items.map(item => ({
        id: item.contentDetails.videoId,
        title: item.snippet.title,
        channel: item.snippet.videoOwnerChannelTitle,
        thumbnail: item.snippet.thumbnails?.medium?.url,
        duration: 'Unknown', // Duration requires additional API call
        videoId: item.contentDetails.videoId
      }));
    } catch (error) {
      console.error('Error fetching playlist videos:', error);
      throw error;
    }
  }

  // Get video duration (requires separate API call)
  async getVideoDuration(videoId) {
    if (!this.accessToken) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoId}&access_token=${this.accessToken}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.items && data.items.length > 0) {
        return this.formatDuration(data.items[0].contentDetails.duration);
      }
      return 'Unknown';
    } catch (error) {
      console.error('Error fetching video duration:', error);
      return 'Unknown';
    }
  }

  // Format ISO 8601 duration to readable format
  formatDuration(duration) {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    const hours = (match[1] || '').replace('H', '');
    const minutes = (match[2] || '').replace('M', '');
    const seconds = (match[3] || '').replace('S', '');

    let result = '';
    if (hours) result += `${hours}:`;
    result += `${minutes.padStart(2, '0')}:`;
    result += seconds.padStart(2, '0');

    return result;
  }
}

// Create a singleton instance
const youtubeOAuth = new YouTubeOAuth();

export default youtubeOAuth;
