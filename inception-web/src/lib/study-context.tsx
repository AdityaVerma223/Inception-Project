import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { CONTENT } from '@/content';
import { focusAudio, type FocusTrackId } from '@/lib/focus-audio';
import { useStudyStore, type DeletedSubjectSnapshot } from '@/lib/study-store';
import { useAuth } from '@/lib/auth-context';
import type { FluidAgentOrbState } from '@/components/liquid-glass-orb';

interface StudyRuntimeContextValue {
  store: ReturnType<typeof useStudyStore>;
  // Shared live focus timer
  presetId: string;
  focusMinutes: number;
  focusSecondsLeft: number;
  focusRunning: boolean;
  activeFocusTaskId: string | null;
  orbState: FluidAgentOrbState;
  setPreset: (presetId: string) => void;
  adjustMinutes: (delta: number) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  completeNow: () => void;
  startTaskFocus: (taskId: string, minutes?: number) => void;
  setOrbState: (state: FluidAgentOrbState) => void;
  // Shared generative focus music
  track: FocusTrackId;
  audioPlaying: boolean;
  volume: number;
  autoPlayWithTimer: boolean;
  selectTrack: (track: FocusTrackId, autoStart?: boolean) => void;
  toggleAudio: () => void;
  setVolume: (vol: number) => void;
  setAutoPlayWithTimer: (val: boolean) => void;
  // Soft toast feedback & undo deleted subject
  toastMessage: string | null;
  notify: (msg: string) => void;
  deletedSubjectUndo: DeletedSubjectSnapshot | null;
  requestSubjectUndo: (snapshot: DeletedSubjectSnapshot) => void;
  undoSubjectDelete: () => void;
  dismissSubjectUndo: () => void;
}

const StudyRuntimeContext = createContext<StudyRuntimeContextValue | null>(null);

export function StudyRuntimeProvider({ children }: { children: ReactNode }) {
  const { user, isDemo } = useAuth();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deletedSubjectUndo, setDeletedSubjectUndo] = useState<DeletedSubjectSnapshot | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const handleImported = useCallback(() => {
    setToastMessage('Imported local study data to your account');
  }, []);

  const store = useStudyStore({
    userId: isDemo ? null : (user?.id ?? null),
    storageKey: isDemo ? 'inception-study-demo-v1' : undefined,
    onError: notify,
    onImported: handleImported,
  });

  const [presetId, setPresetId] = useState('pomodoro');
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [activeFocusTaskId, setActiveFocusTaskId] = useState<string | null>(store.state.tasks[0]?.id ?? null);
  const [orbState, setOrbState] = useState<FluidAgentOrbState>('idle');

  const [track, setTrack] = useState<FocusTrackId>('lofi');
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.55);
  const [autoPlayWithTimer, setAutoPlayWithTimer] = useState(true);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    if (!deletedSubjectUndo) return;
    const t = window.setTimeout(() => setDeletedSubjectUndo(null), 8500);
    return () => window.clearTimeout(t);
  }, [deletedSubjectUndo]);

  const requestSubjectUndo = useCallback((snapshot: DeletedSubjectSnapshot) => {
    setDeletedSubjectUndo(snapshot);
  }, []);

  const undoSubjectDelete = useCallback(() => {
    if (!deletedSubjectUndo) return;
    store.restoreSubject(deletedSubjectUndo);
    notify(`Restored "${deletedSubjectUndo.subject.name}"`);
    setDeletedSubjectUndo(null);
  }, [deletedSubjectUndo, store, notify]);

  const dismissSubjectUndo = useCallback(() => {
    setDeletedSubjectUndo(null);
  }, []);

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          setOrbState('success');
          store.logFocusSession(focusMinutes);
          focusAudio.playChime();
          notify(`Logged ${focusMinutes}m focus session`);
          return focusMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusMinutes, store, notify]);

  const setPreset = useCallback((id: string) => {
    const preset = CONTENT.focusModes.presets.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(id);
    setFocusRunning(false);
    setFocusMinutes(preset.minutes);
    setFocusSecondsLeft(preset.minutes * 60);
    setOrbState(id === 'break' ? 'speaking' : id === 'recall' ? 'searching' : 'idle');
  }, []);

  const adjustMinutes = useCallback((delta: number) => {
    setFocusMinutes((prev) => {
      const next = Math.max(5, Math.min(120, prev + delta));
      if (!focusRunning) setFocusSecondsLeft(next * 60);
      return next;
    });
  }, [focusRunning]);

  const selectTrack = useCallback((nextTrack: FocusTrackId, autoStart = true) => {
    setTrack(nextTrack);
    focusAudio.setTrack(nextTrack);
    if (autoStart && !focusAudio.isPlaying()) {
      focusAudio.start(nextTrack, volume);
      setAudioPlaying(true);
      setOrbState('thinking');
    }
  }, [volume]);

  const toggleAudio = useCallback(() => {
    if (focusAudio.isPlaying()) {
      focusAudio.stop();
      setAudioPlaying(false);
      if (!focusRunning) setOrbState('idle');
    } else {
      focusAudio.start(track, volume);
      setAudioPlaying(true);
      setOrbState('thinking');
    }
  }, [track, volume, focusRunning]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    focusAudio.setVolume(clamped);
  }, []);

  const toggleTimer = useCallback(() => {
    setFocusRunning((running) => {
      const next = !running;
      if (next) {
        setOrbState('thinking');
        if (autoPlayWithTimer && !focusAudio.isPlaying()) {
          focusAudio.start(track, volume);
          setAudioPlaying(true);
        }
      } else {
        setOrbState(audioPlaying ? 'thinking' : 'idle');
      }
      return next;
    });
  }, [autoPlayWithTimer, track, volume, audioPlaying]);

  const resetTimer = useCallback(() => {
    setFocusRunning(false);
    setFocusSecondsLeft(focusMinutes * 60);
    setOrbState(audioPlaying ? 'thinking' : 'idle');
  }, [focusMinutes, audioPlaying]);

  const completeNow = useCallback(() => {
    const totalSecs = focusMinutes * 60;
    const elapsedSecs = totalSecs - focusSecondsLeft;
    const loggedMinutes =
      elapsedSecs > 0 ? Math.max(1, Math.round(elapsedSecs / 60)) : focusMinutes;
    setFocusRunning(false);
    store.logFocusSession(loggedMinutes);
    focusAudio.playChime();
    setOrbState('success');
    setFocusSecondsLeft(totalSecs);
    notify(`Completed ${loggedMinutes}m session`);
  }, [focusMinutes, focusSecondsLeft, store, notify]);

  const startTaskFocus = useCallback((taskId: string, minutes?: number) => {
    setActiveFocusTaskId(taskId);
    const task = store.state.tasks.find((t) => t.id === taskId);
    const mins = minutes ?? (task ? Math.min(90, Math.max(15, task.estimatedMinutes)) : 25);
    setFocusMinutes(mins);
    setFocusSecondsLeft(mins * 60);
    setFocusRunning(true);
    setOrbState('thinking');
    if (autoPlayWithTimer && !focusAudio.isPlaying()) {
      focusAudio.start(track, volume);
      setAudioPlaying(true);
    }
    notify(`Focusing on ${task?.title ?? 'session'} (${mins}m)`);
  }, [store.state.tasks, autoPlayWithTimer, track, volume, notify]);

  return (
    <StudyRuntimeContext.Provider
      value={{
        store,
        presetId,
        focusMinutes,
        focusSecondsLeft,
        focusRunning,
        activeFocusTaskId,
        orbState,
        setPreset,
        adjustMinutes,
        toggleTimer,
        resetTimer,
        completeNow,
        startTaskFocus,
        setOrbState,
        track,
        audioPlaying,
        volume,
        autoPlayWithTimer,
        selectTrack,
        toggleAudio,
        setVolume,
        setAutoPlayWithTimer,
        toastMessage,
        notify,
        deletedSubjectUndo,
        requestSubjectUndo,
        undoSubjectDelete,
        dismissSubjectUndo,
      }}
    >
      {children}
    </StudyRuntimeContext.Provider>
  );
}

export function useStudyRuntime() {
  const ctx = useContext(StudyRuntimeContext);
  if (!ctx) throw new Error('useStudyRuntime must be used inside StudyRuntimeProvider');
  return ctx;
}
