# Ultimate YouTube Music - Playlist Organizer

A modern web application for organizing YouTube videos into playlists with drag and drop functionality. Create custom playlists, search for videos, and enjoy sequential playback.

## Features

- 🎵 **Create Custom Playlists** - Organize your favorite videos into personalized playlists
- 🔍 **Video Search** - Search for YouTube videos with a clean, intuitive interface
- 📋 **Easy Add** - Add videos to playlists using the dropdown menu on each video card
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices
- 💾 **Local Storage** - Your playlists are automatically saved in your browser
- 🎮 **Sequential Playback** - Play videos in your playlists one after another
- 🎨 **Modern UI** - Beautiful, modern interface with smooth animations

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

3. **Configure YouTube API (Optional but Recommended):**
   
   The app works with demo data by default, but for real YouTube search functionality:
   
   a. Get a YouTube Data API v3 key:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the YouTube Data API v3
   - Go to Credentials and create an API key
   - Copy the API key
   
   b. Create a `.env` file in the project root:
   ```bash
   cp env.example .env
   ```
   
   c. Add your API key to the `.env` file:
   ```
   VITE_YOUTUBE_API_KEY=your_actual_api_key_here
   ```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:3000`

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
├── App.jsx                  # Main application component
├── main.jsx                # Application entry point
└── index.css               # Global styles
```

### Key Features Implementation

- **Real YouTube Search**: Integrated with YouTube Data API v3 for actual video search
- **Fallback Mode**: Works with demo data when API key is not configured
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

## YouTube API Usage

### API Quotas and Limits

The YouTube Data API v3 has daily quotas and rate limits:

- **Free Tier**: 10,000 units per day
- **Search Request**: 100 units
- **Video Details Request**: 1 unit per video

### Cost Considerations

- The free tier is sufficient for personal use and development
- For production apps, consider upgrading to a paid plan
- Monitor your usage in the Google Cloud Console

### Best Practices

- Cache search results when possible
- Implement proper error handling for quota limits
- Use the API responsibly and follow YouTube's terms of service

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- YouTube for the inspiration and API
- The React and Vite communities for excellent tooling
- Lucide for beautiful icons
- Google Cloud Platform for the YouTube Data API
