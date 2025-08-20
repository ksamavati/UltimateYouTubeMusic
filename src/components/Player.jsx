import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipForward, SkipBack, Square, ChevronUp, ChevronDown } from "lucide-react";

const Player = ({ playlist, currentVideoIndex, isPlaying, onPlayNext, onPlayPrevious, onStop, onTogglePlayPause }) => {
	const playerRef = useRef(null);
	const [player, setPlayer] = useState(null);
	const [apiReady, setApiReady] = useState(false);
	const [playerReady, setPlayerReady] = useState(false);
	const [isVideoExpanded, setIsVideoExpanded] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [isSeeking, setIsSeeking] = useState(false);

	// Ensure currentVideoIndex is within bounds
	const safeVideoIndex = Math.max(0, Math.min(currentVideoIndex, playlist.videos.length - 1));
	const currentVideo = playlist.videos[safeVideoIndex];

	// Reset player state when playlist changes significantly
	useEffect(() => {
		if (player && typeof player.destroy === "function") {
			player.destroy();
			setPlayer(null);
			setPlayerReady(false);
		}
	}, [playlist.id, playlist.videos.length]);

	// Handle currentVideoIndex changes (e.g., when playlist is reordered)
	useEffect(() => {
		// If the current video index changed due to playlist modifications,
		// we need to reset the player to load the new video
		if (player && typeof player.destroy === "function") {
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
			const tag = document.createElement("script");
			tag.src = "https://www.youtube.com/iframe_api";
			const firstScriptTag = document.getElementsByTagName("script")[0];
			firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
		}

		// Set up the callback for when API is ready
		window.onYouTubeIframeAPIReady = () => {
			console.log("YouTube iframe API ready");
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
			if (player && typeof player.destroy === "function") {
				player.destroy();
			}

			try {
				const newPlayer = new window.YT.Player(playerRef.current, {
					height: "100%",
					width: "100%",
					videoId: currentVideo.videoId,
					playerVars: {
						autoplay: isPlaying ? 1 : 0,
						controls: 0,           // Changed from 1 to 0 to hide YouTube controls
						fs: 0,
						cc_load_policy: 0,
						disablekb: 1,          // Added to disable keyboard controls
						modestbranding: 0,     // Hide YouTube logo completely
						showinfo: 0,           // Hide video title and info (you already have this)
						iv_load_policy: 3,     // Hide video annotations (you already have this)
						color: "white",        // Set player color theme
						playsinline: 1,        // Prevent fullscreen on mobile
						origin: window.location.origin, // Security setting
					},
					events: {
						onReady: (event) => {
							console.log("Player ready");
							setPlayerReady(true);

							// Get initial duration
							try {
								const videoDuration = event.target.getDuration();
								setDuration(videoDuration);
							} catch (error) {
								console.error("Error getting duration:", error);
							}

							if (isPlaying) {
								try {
									event.target.playVideo();
								} catch (error) {
									console.error("Error playing video:", error);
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
							console.error("YouTube player error:", event.data);
							setPlayerReady(false);
						},
					},
				});

				setPlayer(newPlayer);
				setPlayerReady(false); // Reset until onReady is called
			} catch (error) {
				console.error("Error creating YouTube player:", error);
				setPlayerReady(false);
			}
		};

		// Small delay to ensure DOM element is ready
		const timer = setTimeout(initializePlayer, 100);

		return () => {
			clearTimeout(timer);
			if (player && typeof player.destroy === "function") {
				player.destroy();
			}
		};
	}, [currentVideo, apiReady]); // Removed isPlaying from dependencies

	// Handle play/pause
	useEffect(() => {
		if (!player || !playerReady) return;

		try {
			if (isPlaying) {
				if (typeof player.playVideo === "function") {
					player.playVideo();
				}
			} else {
				if (typeof player.pauseVideo === "function") {
					player.pauseVideo();
				}
			}
		} catch (error) {
			console.error("Error controlling player:", error);
		}
	}, [isPlaying, player, playerReady]);

	// Progress tracking effect
	useEffect(() => {
		if (!player || !playerReady || isSeeking) return;

		const updateProgress = () => {
			try {
				if (typeof player.getCurrentTime === "function") {
					const time = player.getCurrentTime();
					setCurrentTime(time);
				}
			} catch (error) {
				console.error("Error getting current time:", error);
			}
		};

		const interval = setInterval(updateProgress, 1000); // Update every second

		return () => clearInterval(interval);
	}, [player, playerReady, isSeeking]);



	// Handle seeking
	const handleSeek = (e) => {
		if (!player || !playerReady || !duration) return;

		const rect = e.currentTarget.getBoundingClientRect();
		const clickX = e.clientX - rect.left;
		const percentage = clickX / rect.width;
		const seekTime = percentage * duration;

		try {
			if (typeof player.seekTo === "function") {
				setIsSeeking(true);
				player.seekTo(seekTime, true);
				setCurrentTime(seekTime);

				// Reset seeking flag after a short delay
				setTimeout(() => setIsSeeking(false), 100);
			}
		} catch (error) {
			console.error("Error seeking:", error);
			setIsSeeking(false);
		}
	};

	// Format time helper
	const formatTime = (seconds) => {
		if (!seconds || isNaN(seconds)) return "0:00";
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	if (!currentVideo) {
		return (
			<div className="mini-player" style={{ padding: "0px" }}>
				<div className="player-header">
					<h3 style={{ fontSize: "13px", fontWeight: "600", marginBottom: "0px", color: "#333" }}>Now Playing</h3>
					<p style={{ fontSize: "11px", color: "#666" }}>No videos in playlist</p>
				</div>
				<div
					style={{
						padding: "0px",
						textAlign: "center",
						color: "#666",
						fontSize: "11px",
					}}>
					Add videos to this playlist to start playing
				</div>
			</div>
		);
	}

	return (
		<div className="mini-player" style={{ padding: "0px" }}>
			{/* Header with Expand/Collapse Button */}
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					marginBottom: "8px",
					padding: "0 4px",
				}}>
				<div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
					<h3 style={{ fontSize: "12px", fontWeight: "600", color: "#333", margin: "0" }}>
						Now Playing
						{isPlaylistUpdating && (
							<span
								style={{
									fontSize: "9px",
									color: "#007bff",
									marginLeft: "6px",
									animation: "pulse 1s infinite",
								}}>
								Updating...
							</span>
						)}
					</h3>
					<span style={{ fontSize: "10px", color: "#666" }}>
						{safeVideoIndex + 1} of {playlist.videos.length}
					</span>
				</div>
				<button
					onClick={() => setIsVideoExpanded(!isVideoExpanded)}
					style={{
						background: "none",
						border: "none",
						color: "#667eea",
						cursor: "pointer",
						padding: "4px",
						borderRadius: "4px",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						transition: "all 0.2s ease",
					}}
					title={isVideoExpanded ? "Hide video" : "Show video"}>
					{isVideoExpanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
				</button>
			</div>

			{/* Video Player - Hidden by default, slides up when expanded */}
			<div
				style={{
					height: isVideoExpanded ? "auto" : "0",
					overflow: "hidden",
					transition: "height 0.3s ease",
					marginBottom: isVideoExpanded ? "12px" : "0",
				}}>
				<div
					style={{
						position: "relative",
						borderRadius: "0px",
						overflow: "hidden",
						// boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
						width: "100%",
						aspectRatio: "16/9",
					}}>
					<div
						ref={playerRef}
						style={{
							width: "100%",
							height: "100%",
						}}
					/>
					{/* Invisible overlay to block YouTube interactions */}
					<div
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						width: "100%",
						height: "100%",
						backgroundColor: "transparent",
						zIndex: 10,
						cursor: "default",
						pointerEvents: "auto",
					}}
					onMouseDown={(e) => e.preventDefault()}
					onMouseUp={(e) => e.preventDefault()}
					onClick={(e) => e.preventDefault()}
					onDoubleClick={(e) => e.preventDefault()}
					onContextMenu={(e) => e.preventDefault()}
					onMouseEnter={(e) => e.preventDefault()}
					onMouseLeave={(e) => e.preventDefault()}
					onMouseMove={(e) => e.preventDefault()}
					onMouseOver={(e) => e.preventDefault()}
					onMouseOut={(e) => e.preventDefault()}
					onWheel={(e) => e.preventDefault()}
					/>

					{/* Loading indicator */}
					{!playerReady && (
						<div
							style={{
								position: "absolute",
								top: "50%",
								left: "50%",
								transform: "translate(-50%, -50%)",
								background: "rgba(0, 0, 0, 0.8)",
								color: "white",
								padding: "8px 12px",
								borderRadius: "4px",
								fontSize: "12px",
							}}>
							Loading...
						</div>
					)}
				</div>
			</div>

			{/* Video Info */}
			<div style={{ marginBottom: "8px" }}>
				{currentVideo.spotifyTrack ? (
					<>
						<div
							style={{
								fontSize: "11px",
								fontWeight: "500",
								color: "#1DB954",
								marginBottom: "2px",
								overflow: "hidden",
								textOverflow: "ellipsis",
								whiteSpace: "nowrap",
							}}>
							{currentVideo.spotifyTrack.name}
						</div>
						<div style={{ fontSize: "10px", color: "#1DB954" }}>{currentVideo.spotifyTrack.artist}</div>
					</>
				) : (
					<>
						<div
							style={{
								fontSize: "11px",
								fontWeight: "500",
								color: "#333",
								marginBottom: "2px",
								overflow: "hidden",
								textOverflow: "ellipsis",
								whiteSpace: "nowrap",
							}}>
							{currentVideo.title}
						</div>
						<div style={{ fontSize: "10px", color: "#666" }}>{currentVideo.channel}</div>
					</>
				)}
			</div>

			{/* Progress Bar */}
			<div style={{ marginBottom: "8px" }}>
				<div
					style={{
						width: "100%",
						height: "4px",
						background: "#e0e0e0",
						borderRadius: "2px",
						overflow: "hidden",
						position: "relative",
						cursor: "pointer",
					}}
					onClick={handleSeek}
					title="Click to seek">
					<div
						style={{
							width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
							height: "100%",
							background: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
							borderRadius: "2px",
							transition: isSeeking ? "none" : "width 0.3s ease",
						}}
					/>
				</div>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						fontSize: "9px",
						color: "#666",
						marginTop: "2px",
					}}>
					<span>{formatTime(currentTime)}</span>
					<span>{formatTime(duration)}</span>
				</div>
			</div>

			{/* Mini Controls */}
			<div style={{ display: "flex", justifyContent: "center", gap: "6px", marginBottom: "6px" }}>
				<button className="mini-control-button" onClick={onPlayPrevious} disabled={safeVideoIndex === 0} title="Previous" style={{ padding: "4px" }}>
					<SkipBack size={12} />
				</button>

				<button className="mini-control-button" onClick={onTogglePlayPause} disabled={!playerReady} title={isPlaying ? "Pause" : "Play"} style={{ padding: "4px" }}>
					{isPlaying ? <Pause size={14} /> : <Play size={14} />}
				</button>

				<button className="mini-control-button" onClick={onPlayNext} disabled={safeVideoIndex === playlist.videos.length - 1} title="Next" style={{ padding: "4px" }}>
					<SkipForward size={12} />
				</button>
			</div>


		</div>
	);
};

export default Player;
