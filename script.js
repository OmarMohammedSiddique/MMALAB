// ====== DOM Elements ======
const audio = document.getElementById('audio-element');
const btnPlayPause = document.getElementById('btn-play-pause');
const playPauseIcon = document.getElementById('play-pause-icon');
const btnSkipForward = document.getElementById('btn-skip-forward');
const btnSkipBackward = document.getElementById('btn-skip-backward');

const progressBar = document.getElementById('progress-bar');
const currentTimeDisplay = document.getElementById('current-time');
const durationDisplay = document.getElementById('duration');

const volumeBar = document.getElementById('volume-bar');
const btnMute = document.getElementById('btn-mute');
const volumeIcon = document.getElementById('volume-icon');

const btnLoop = document.getElementById('btn-loop');
const btnSpeed = document.getElementById('btn-speed');
const speedLabel = document.getElementById('speed-label');

const albumArt = document.getElementById('album-art');

// ====== State Variables ======
let isPlaying = false;
let isMuted = false;
let isLooping = false;
let currentSpeedIndex = 1; // Maps to 1.0x
const playbackSpeeds = [0.5, 1.0, 1.5, 2.0];

// ====== Core Playback Functions ======

// Toggle Play/Pause
function togglePlayPause() {
    if (audio.paused) {
        audio.play().then(() => {
            isPlaying = true;
            updatePlayPauseUI();
        }).catch(err => {
            console.error("Error playing audio", err);
        });
    } else {
        audio.pause();
        isPlaying = false;
        updatePlayPauseUI();
    }
}

function updatePlayPauseUI() {
    if (isPlaying) {
        playPauseIcon.textContent = '⏸';
        btnPlayPause.classList.add('playing');
        albumArt.classList.add('playing');
    } else {
        playPauseIcon.textContent = '▶';
        btnPlayPause.classList.remove('playing');
        albumArt.classList.remove('playing');
    }
}

// Format time in seconds to M:SS
function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Update progress bar and time display as audio plays
function updateProgress() {
    const { currentTime, duration } = audio;
    
    // Always update current time even if duration is not fully loaded
    currentTimeDisplay.textContent = formatTime(currentTime);
    
    if (isNaN(duration) || duration === Infinity || duration === 0) return;

    const progressPercent = (currentTime / duration) * 100;
    
    progressBar.value = progressPercent;
    
    // Update the slider background visual hack
    progressBar.style.background = `linear-gradient(to right, var(--accent-color) ${progressPercent}%, var(--slider-bg) ${progressPercent}%)`;
}

// Seek audio when slider is dragged
function setAudioProgress() {
    const duration = audio.duration;
    if (isNaN(duration)) return;
    
    const newTime = (progressBar.value / 100) * duration;
    audio.currentTime = newTime;
    
    progressBar.style.background = `linear-gradient(to right, var(--accent-color) ${progressBar.value}%, var(--slider-bg) ${progressBar.value}%)`;
}

// Skip forward/backward
function skipForward() {
    audio.currentTime = Math.min(audio.currentTime + 10, audio.duration);
}

function skipBackward() {
    audio.currentTime = Math.max(audio.currentTime - 10, 0);
}

// ====== Additional Features ======

// Volume control
function handleVolumeChange() {
    const volume = volumeBar.value;
    audio.volume = volume;
    
    // Update visual
    volumeBar.style.background = `linear-gradient(to right, var(--text-primary) ${volume * 100}%, var(--slider-bg) ${volume * 100}%)`;

    // Handle icons based on volume level
    if (volume == 0) {
        setMuteState(true);
    } else {
        setMuteState(false, volume);
    }
}

function toggleMute() {
    if (isMuted) {
        // Restore volume
        const prevVolume = audio.dataset.prevVolume || 1;
        volumeBar.value = prevVolume;
        audio.volume = prevVolume;
        setMuteState(false, prevVolume);
    } else {
        // Mute
        audio.dataset.prevVolume = audio.volume; // store current volume
        volumeBar.value = 0;
        audio.volume = 0;
        setMuteState(true);
    }
    
    volumeBar.style.background = `linear-gradient(to right, var(--text-primary) ${volumeBar.value * 100}%, var(--slider-bg) ${volumeBar.value * 100}%)`;
}

function setMuteState(muted, vol = 1) {
    isMuted = muted;
    
    if (muted) {
        volumeIcon.textContent = '🔇';
        btnMute.classList.add('active'); // highlight button to show muted state or use red color, but our design uses accent color for active
    } else {
        btnMute.classList.remove('active');
        // Update icon based on volume level
        if (vol < 0.5) {
            volumeIcon.textContent = '🔉';
        } else {
            volumeIcon.textContent = '🔊';
        }
    }
}

// Toggle Loop
function toggleLoop() {
    isLooping = !isLooping;
    audio.loop = isLooping;
    
    if (isLooping) {
        btnLoop.classList.add('active');
    } else {
        btnLoop.classList.remove('active');
    }
}

// Cycle playback speed
function cycleSpeed() {
    currentSpeedIndex = (currentSpeedIndex + 1) % playbackSpeeds.length;
    const newSpeed = playbackSpeeds[currentSpeedIndex];
    audio.playbackRate = newSpeed;
    speedLabel.textContent = `${newSpeed.toFixed(1)}x`;
}

// ====== Event Listeners ======

// Play/Pause
btnPlayPause.addEventListener('click', togglePlayPause);

// Progress Range
audio.addEventListener('timeupdate', updateProgress);
progressBar.addEventListener('input', setAudioProgress);

// Load metadata to get duration
audio.addEventListener('loadedmetadata', () => {
    durationDisplay.textContent = formatTime(audio.duration);
});

// Audio ended
audio.addEventListener('ended', () => {
    if (!isLooping) {
        isPlaying = false;
        updatePlayPauseUI();
    }
});

// Skip controls
btnSkipForward.addEventListener('click', skipForward);
btnSkipBackward.addEventListener('click', skipBackward);

// Volume and Mute
volumeBar.addEventListener('input', handleVolumeChange);
btnMute.addEventListener('click', toggleMute);

// Additional features toggles
btnLoop.addEventListener('click', toggleLoop);
btnSpeed.addEventListener('click', cycleSpeed);

// Keyboard accessibility & interactivity
document.addEventListener('keydown', (e) => {
    // Only apply if not focused on an input element
    if (document.activeElement.tagName === 'INPUT') return;

    switch(e.code) {
        case 'Space':
            e.preventDefault();
            togglePlayPause();
            break;
        case 'ArrowRight':
            e.preventDefault();
            skipForward();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            skipBackward();
            break;
        case 'ArrowUp':
            e.preventDefault();
            volumeBar.value = Math.min(parseFloat(volumeBar.value) + 0.1, 1).toString();
            handleVolumeChange();
            break;
        case 'ArrowDown':
            e.preventDefault();
            volumeBar.value = Math.max(parseFloat(volumeBar.value) - 0.1, 0).toString();
            handleVolumeChange();
            break;
        case 'KeyM':
            e.preventDefault();
            toggleMute();
            break;
    }
});
