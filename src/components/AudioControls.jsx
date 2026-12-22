import React, { useState } from 'react';
import { Maximize2, Minimize2, Music2, Sparkles, Volume2, VolumeX } from 'lucide-react';

export default function AudioControls({
  birthdayEnabled,
  musicEnabled,
  birthdayPlaying,
  musicPlaying,
  blocked,
  missingFiles,
  onToggleBirthday,
  onToggleMusic,
  onUnlock,
}) {
  const [fullscreen, setFullscreen] = useState(false);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      /* Fullscreen is optional and may be unavailable in embedded browsers. */
    }
  };

  React.useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const anyPlaying = birthdayPlaying || musicPlaying;
  const statusLabel = blocked
    ? 'Sound waiting for a tap'
    : missingFiles.length > 0
      ? 'Some audio files missing'
      : anyPlaying
        ? 'Sound is on'
        : birthdayEnabled || musicEnabled
          ? 'Sound enabled'
          : 'Sound is muted';

  return (
    <div className="audio-dock" role="group" aria-label="Sound and display controls">
      {blocked && (
        <button type="button" className="audio-unlock-pill" onClick={onUnlock}>
          <Volume2 size={15} aria-hidden="true" />
          Tap to enable sound 🔊
        </button>
      )}
      <div className="audio-dock__bar">
        <span className={`audio-status-dot ${anyPlaying ? 'is-playing' : ''}`} title={statusLabel} />
        <button
          type="button"
          className={`audio-chip ${birthdayEnabled ? 'is-on' : ''}`}
          onClick={onToggleBirthday}
          aria-pressed={birthdayEnabled}
          title={`Happy Birthday sound: ${birthdayEnabled ? 'ON' : 'OFF'} (${birthdayPlaying ? 'playing' : 'silent'})`}
        >
          <Sparkles size={14} aria-hidden="true" />
          <span>Birthday</span>
          <span className="audio-chip__state">{birthdayEnabled ? (birthdayPlaying ? 'ON ♪' : 'ON') : 'OFF'}</span>
        </button>
        <button
          type="button"
          className={`audio-chip ${musicEnabled ? 'is-on' : ''}`}
          onClick={onToggleMusic}
          aria-pressed={musicEnabled}
          title={`Background music: ${musicEnabled ? 'ON' : 'OFF'} (${musicPlaying ? 'playing' : 'silent'})`}
        >
          <Music2 size={14} aria-hidden="true" />
          <span>Music</span>
          <span className="audio-chip__state">{musicEnabled ? (musicPlaying ? 'ON ♪' : 'ON') : 'OFF'}</span>
        </button>
        <button
          type="button"
          className="audio-icon-btn"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
        {!anyPlaying && !blocked && (
          <VolumeX size={13} className="audio-muted-hint" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
