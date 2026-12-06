import { Music2, Pause, Play, RotateCcw, Volume2, X } from 'lucide-react';
import { CONTENT, type RouteId, type StudySectionSlug } from '@/content';
import { useStudyRuntime } from '@/lib/study-context';
import { focusAudio } from '@/lib/focus-audio';

interface FocusAudioDockProps {
  onNavigate: (route: RouteId, section?: StudySectionSlug) => void;
}

/**
 * Minimal Floating Pill Bar styled identically to `.site-navbar-unified-pill`.
 * Only renders when focus music or the focus timer is active, letting users pause,
 * mute/stop, or jump straight to Focus Timer from anywhere in the app.
 */
export function FocusAudioDock({ onNavigate }: FocusAudioDockProps) {
  const {
    track,
    audioPlaying,
    focusRunning,
    focusSecondsLeft,
    toggleAudio,
    toggleTimer,
    toastMessage,
    deletedSubjectUndo,
    undoSubjectDelete,
    dismissSubjectUndo,
  } = useStudyRuntime();

  const currentTrackMeta = CONTENT.focusModes.tracks.find((t) => t.id === track);
  const mins = Math.floor(focusSecondsLeft / 60).toString().padStart(2, '0');
  const secs = (focusSecondsLeft % 60).toString().padStart(2, '0');

  if (!audioPlaying && !focusRunning && !toastMessage && !deletedSubjectUndo) return null;

  return (
    <div className="focus-dock-stack">
      {toastMessage && (
        <div className="focus-toast-pill" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}

      {deletedSubjectUndo && (
        <div className="focus-undo-pill" role="status" aria-live="polite">
          <span className="focus-undo-text">
            Deleted &ldquo;{deletedSubjectUndo.subject.name}&rdquo;
          </span>
          <button
            type="button"
            className="soap-bubble-surface soap-bubble-button focus-undo-btn"
            onClick={undoSubjectDelete}
          >
            <span className="soap-bubble-button-content">
              <RotateCcw size={12} aria-hidden="true" />
              <span>Undo</span>
            </span>
          </button>
          <button
            type="button"
            className="focus-undo-dismiss"
            aria-label="Dismiss undo"
            onClick={dismissSubjectUndo}
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      {(audioPlaying || focusRunning) && (
        <div className="focus-floating-dock" role="region" aria-label="Active focus session and audio">
          <button
            type="button"
            className="focus-dock-info"
            onClick={() => onNavigate('study', audioPlaying && !focusRunning ? 'soundscapes' : 'focus-timer')}
          >
            <span className={`focus-dock-pulse ${audioPlaying ? 'is-active' : ''}`} aria-hidden="true" />
            <Music2 size={13} aria-hidden="true" />
            <span className="focus-dock-track">{currentTrackMeta?.title ?? 'Focus'}</span>
            <span className="focus-dock-sep">·</span>
            <span className="focus-dock-time">{mins}:{secs}</span>
          </button>

          <button
            type="button"
            className="focus-dock-btn"
            aria-label={focusRunning ? 'Pause timer' : 'Resume timer'}
            onClick={toggleTimer}
          >
            {focusRunning ? <Pause size={13} /> : <Play size={13} />}
          </button>

          <button
            type="button"
            className="focus-dock-btn"
            aria-label={audioPlaying ? 'Pause soundscape' : 'Stop and close dock'}
            onClick={() => {
              if (audioPlaying) toggleAudio();
              else focusAudio.stop();
            }}
          >
            {audioPlaying ? <Volume2 size={13} /> : <X size={13} />}
          </button>
        </div>
      )}
    </div>
  );
}
