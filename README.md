# Ultimate YouTube Music - Playlist Organizer

A modern web application for organizing YouTube videos into playlists with drag and drop functionality. Create custom playlists, search for videos, and enjoy sequential playback.

## Features

- 🎵 **Create Custom Playlists** - Organize your favorite videos into personalized playlists
- 🔍 **Video Search** - Search for YouTube videos with a clean, intuitive interface
- 🎵 **Spotify Integration** - Automatically find song titles and artists for YouTube videos
- 🎵 **Spotify Playlist Import** - Drag & drop Spotify playlists to convert them to YouTube videos
- 📋 **Easy Add** - Add videos to playlists using the dropdown menu on each video card
- 🔐 **YouTube Integration** - Import your existing YouTube playlists automatically
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices
- 💾 **Local Storage** - Your playlists are automatically saved in your browser
- 🎮 **Sequential Playback** - Play videos in your playlists one after another
- 🎨 **Modern UI** - Beautiful, modern interface with smooth animations
- 🔄 **Drag & Drop** - Reorder videos within playlists and copy between playlists

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn
- YouTube Data API v3 key (optional, for real search functionality)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd UltimateYouTubeMusic
```

2. Install dependencies:
```bash
npm install
```

3. **Configure YouTube API and OAuth (Recommended):**
   
   The app works with demo data by default, but for full functionality with YouTube integration:
   
   a. Set up Google Cloud Project:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the YouTube Data API v3
   
   b. Create OAuth 2.0 Credentials:
   - Go to Credentials in the Google Cloud Console
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Choose "Web application" as the application type
   - Add your domain to "Authorized JavaScript origins" (e.g., `http://localhost:3000` for development)
   - Add your domain to "Authorized redirect URIs" (e.g., `http://localhost:3000` for development)
   - Copy the Client ID
   
   c. Create API Key (Optional, for search functionality):
   - In the same Credentials section, click "Create Credentials" → "API Key"
   - Copy the API key
   
   d. Create a `.env` file in the project root:
   ```bash
   cp env.example .env
   ```
   
   e. Add your credentials to the `.env` file:
   ```
   VITE_YOUTUBE_API_KEY=your_actual_api_key_here
   VITE_GOOGLE_CLIENT_ID=your_actual_oauth_client_id_here
   ```

4. **Configure Spotify API (Optional, for song title detection):**
   
   The app can automatically find song titles and artists for YouTube videos using Spotify's search:
   
   a. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
   b. Create a new app
   c. Copy the Client ID and Client Secret
   d. Add these to your `.env` file:
   ```
   VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id_here
   VITE_SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here
   ```

5. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:3000`

## How the Spotify Integration Works

### Song Title Detection
When you search for YouTube videos, the app automatically:

1. **Fetches YouTube search results** using the YouTube Data API
2. **Searches Spotify** for each video title to find matching songs
3. **Displays song information** (title and artist) prominently in green
4. **Shows original video details** in small print at the bottom
5. **Falls back gracefully** to original video titles if Spotify search fails

This makes it easy to identify music videos and see the actual song information rather than just video titles.

### Playlist Import
When you drag & drop a Spotify playlist URL:

1. **Extracts playlist ID** from the Spotify URL
2. **Fetches all tracks** from the Spotify playlist using the Spotify Web API
3. **Searches YouTube** for each track using "Song Title - Artist" format
4. **Creates a new playlist** with the found YouTube videos
5. **Preserves metadata** from the original Spotify tracks
6. **Handles errors gracefully** for tracks that can't be found on YouTube

This allows you to quickly convert your Spotify playlists to YouTube video playlists while maintaining all the original track information.

## How to Use

### Creating Playlists

1. In the left sidebar, enter a name for your new playlist in the input field
2. Click the "+" button or press Enter to create the playlist
3. Your new playlist will appear in the playlist list

### Searching for Videos

1. Use the search box at the top of the main content area
2. Enter keywords like "music", "guitar", "piano", etc.
3. Click the search button or press Enter
4. Search results will appear as video cards below

### Adding Videos to Playlists

1. Click the "Add to playlist..." dropdown on any video card
2. Select the playlist you want to add the video to
3. The video will be added to the selected playlist

### Importing Spotify Playlists

1. Open Spotify in your browser and navigate to a playlist
2. Copy the playlist URL from the address bar (e.g., `https://open.spotify.com/playlist/3nyQVmP7wT2gmZpR9cACYO`)
3. Drag the URL from your browser's address bar into the playlist panel
4. The app will automatically:
   - Fetch all tracks from the Spotify playlist
   - Search YouTube for each track using "Song Title - Artist" format
   - Create a new playlist with the found YouTube videos
   - Display the original Spotify track information

### Playing Playlists

1. Click the play button (▶️) on any playlist that contains videos
2. The playlist will start playing in the video player area
3. Use the navigation buttons to skip between videos
4. Videos will play sequentially through the playlist

### Managing Playlists

- **Remove Videos**: Click the trash icon next to any video in a playlist to remove it
- **Select Playlists**: Click on any playlist to view its contents
- **Auto-Save**: All changes are automatically saved to your browser's local storage

## Technical Details

### Built With

- **React 18** - Modern React with hooks and functional components
- **Vite** - Fast build tool and development server
- **Lucide React** - Beautiful, customizable icons
- **CSS3** - Modern styling with gradients and animations

### Project Structure

```
src/
├── components/
│   ├── PlaylistPanel.jsx    # Left sidebar with playlists
│   ├── SearchBox.jsx        # Search functionality
│   ├── VideoGrid.jsx        # Search results display
│   └── Player.jsx          # Video player component
├── services/
│   ├── youtubeApi.js        # YouTube Data API integration
│   └── spotifyApi.js        # Spotify Web API integration
├── App.jsx                  # Main application component
├── main.jsx                # Application entry point
└── index.css               # Global styles
```

### Key Features Implementation

- **Real YouTube Search**: Integrated with YouTube Data API v3 for actual video search
- **Spotify Integration**: Automatically finds song titles and artists for YouTube videos
- **Fallback Mode**: Works with demo data when API keys are not configured
- **Easy Video Addition**: Dropdown menus on video cards for quick playlist addition
- **Local Storage**: Playlists are automatically saved and restored using browser localStorage
- **Responsive Design**: CSS Grid and Flexbox for responsive layouts
- **State Management**: React hooks for efficient state management
- **Error Handling**: Graceful handling of API errors and quota limits

## Future Enhancements

- **YouTube Player** - Embed actual YouTube iframe player for video playback
- **User Accounts** - Cloud storage for playlists across devices
- **Sharing** - Share playlists with friends
- **Import/Export** - Import playlists from YouTube or export to various formats
- **Advanced Search** - Filter by duration, upload date, view count, etc.
- **Playlist Templates** - Pre-made playlist templates for different moods/genres
- **Video Recommendations** - Suggest similar videos based on playlist content

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## API Usage

### YouTube Data API v3

The YouTube Data API v3 has daily quotas and rate limits:

- **Free Tier**: 10,000 units per day
- **Search Request**: 100 units
- **Video Details Request**: 1 unit per video

### Spotify Web API

The Spotify Web API uses Client Credentials flow for authentication:

- **Rate Limits**: 25 requests per second
- **Authentication**: Automatic token refresh
- **Usage**: Free for development and personal use

### Cost Considerations

- Both APIs offer free tiers sufficient for personal use and development
- For production apps, consider upgrading to paid plans
- Monitor your usage in the respective developer dashboards

### Best Practices

- Cache search results when possible
- Implement proper error handling for quota limits
- Use the APIs responsibly and follow their terms of service

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- YouTube for the inspiration and API
- The React and Vite communities for excellent tooling
- Lucide for beautiful icons
- Google Cloud Platform for the YouTube Data API
