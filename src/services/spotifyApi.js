// Spotify Web API service
// You'll need to get a Client ID and Client Secret from: https://developer.spotify.com/dashboard

const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || 'YOUR_SPOTIFY_CLIENT_ID';
const CLIENT_SECRET = import.meta.env.VITE_SPOTIFY_CLIENT_SECRET || 'YOUR_SPOTIFY_CLIENT_SECRET';

let accessToken = null;
let tokenExpiry = 0;

// Get access token using Client Credentials flow
const getAccessToken = async () => {
  // Check if we have a valid token
  if (accessToken && Date.now() < tokenExpiry) {
    return accessToken;
  }

  try {
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': 'Basic ' + btoa(CLIENT_ID + ':' + CLIENT_SECRET)
      },
      body: 'grant_type=client_credentials'
    });

    if (!response.ok) {
      throw new Error(`Failed to get access token: ${response.status}`);
    }

    const data = await response.json();
    accessToken = data.access_token;
    tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // Expire 1 minute early
    
    return accessToken;
  } catch (error) {
    console.error('Error getting Spotify access token:', error);
    throw error;
  }
};

// Search for tracks
export const searchTracks = async (query, limit = 1) => {
  if (!CLIENT_ID || CLIENT_ID === 'YOUR_SPOTIFY_CLIENT_ID' || 
      !CLIENT_SECRET || CLIENT_SECRET === 'YOUR_SPOTIFY_CLIENT_SECRET') {
    throw new Error('Spotify API credentials not configured. Please add VITE_SPOTIFY_CLIENT_ID and VITE_SPOTIFY_CLIENT_SECRET to your .env file');
  }

  try {
    const token = await getAccessToken();
    
    const response = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=${limit}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Spotify search failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.tracks || !data.tracks.items || data.tracks.items.length === 0) {
      return null;
    }

    // Return the top result
    const track = data.tracks.items[0];
    return {
      id: track.id,
      name: track.name,
      artist: track.artists.map(artist => artist.name).join(', '),
      album: track.album.name,
      spotifyUrl: track.external_urls.spotify,
      duration: Math.floor(track.duration_ms / 1000 / 60) + ':' + 
                String(Math.floor((track.duration_ms / 1000) % 60)).padStart(2, '0')
    };
  } catch (error) {
    console.error('Spotify API Error:', error);
    throw error;
  }
};

// Check if API credentials are configured
export const isApiConfigured = () => {
  return CLIENT_ID && CLIENT_ID !== 'YOUR_SPOTIFY_CLIENT_ID' && 
         CLIENT_SECRET && CLIENT_SECRET !== 'YOUR_SPOTIFY_CLIENT_SECRET';
};
