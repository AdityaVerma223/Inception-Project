import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckSquare,
  Headphones,
  Layers,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { CONTENT, type RouteId, type StudySectionSlug } from '@/content';
import { useStudyRuntime } from '@/lib/study-context';
import type { FocusTrackId } from '@/lib/focus-audio';

interface QuickCommandModalProps {
  open: boolean;
  theme: 'light' | 'dark';
  onClose: () => void;
  onNavigate: (route: RouteId, section?: StudySectionSlug) => void;
  onToggleTheme: () => void;
}

/**
 * Clean Command Palette (`Cmd/Ctrl + K` or Search button) matching reactdrops.dev surface/border tokens.
 * Enables 1-keystroke task creation, focus track switching, and section jumping.
 */
export function QuickCommandModal({
  open,
  theme,
  onClose,
  onNavigate,
  onToggleTheme,
}: QuickCommandModalProps) {
  const { store, selectTrack, track, audioPlaying, toggleAudio, notify } = useStudyRuntime();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();

  const handleQuickAddTask = () => {
    const title = query.trim();
    if (!title) return;
    const defaultSub = store.state.subjects[0]?.id ?? '';
    store.addTask(defaultSub, title, '2026-12-02', 'high', 45);
    notify(`Added task "${title}"`);
    onNavigate('study', 'tasks');
    onClose();
  };

  const allNavActions: Array<{ label: string; section: StudySectionSlug; meta: string; icon: typeof Layers }> = [
    { label: 'Focus Timer & Orb', section: 'focus-timer', meta: 'Pomodoro + Deep Work', icon: Sparkles },
    { label: 'Focus Soundscapes', section: 'soundscapes', meta: 'Ambient Study Music', icon: Headphones },
    { label: 'Academic Tasks', section: 'tasks', meta: 'Auto-ranked deadlines', icon: CheckSquare },
    { label: 'Subject Manager', section: 'subjects', meta: 'Confidence & Exam Dates', icon: BookOpen },
    { label: 'Weekly Timetable', section: 'timetable', meta: 'Mon–Sun Schedule', icon: Calendar },
    { label: 'Active Recall & Notes', section: 'flashcards', meta: 'Memory Cards & Scratchpad', icon: Layers },
  ];
  const navActions = allNavActions.filter(
    (a) => !q || a.label.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q)
  );

  const trackActions = CONTENT.focusModes.tracks.filter(
    (t) => !q || t.title.toLowerCase().includes(q) || t.tag.toLowerCase().includes(q)
  );

  return (
    <div className="quick-cmd-backdrop" role="dialog" aria-modal="true" aria-label="Quick command palette" onClick={onClose}>
      <div className="quick-cmd-panel" onClick={(e) => e.stopPropagation()}>
        <div className="quick-cmd-input-row">
          <Search size={15} style={{ opacity: 0.55 }} aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim().length > 2) handleQuickAddTask();
            }}
            placeholder="Jump to module, play focus music, or type a new task & press Enter..."
          />
          <button
            type="button"
            className="quick-cmd-close-btn"
            onClick={onClose}
            aria-label="Close quick command palette"
          >
            <span className="quick-cmd-kbd">ESC</span>
            <span className="quick-cmd-close-mobile">Close</span>
          </button>
        </div>

        <div className="quick-cmd-list">
          {query.trim().length > 0 && (
            <button type="button" className="quick-cmd-item is-accent" onClick={handleQuickAddTask}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <Plus size={14} />
                <span>Add new task: “{query.trim()}”</span>
              </span>
              <span className="quick-cmd-meta">Press Enter</span>
            </button>
          )}

          <div className="quick-cmd-group-label">Study Workspace</div>
          {navActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.section}
                type="button"
                className="quick-cmd-item"
                onClick={() => {
                  onNavigate('study', item.section);
                  onClose();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <Icon size={14} style={{ opacity: 0.72 }} />
                  <span>{item.label}</span>
                </span>
                <span className="quick-cmd-meta">
                  {item.meta} <ArrowRight size={12} style={{ display: 'inline', marginLeft: 4 }} />
                </span>
              </button>
            );
          })}

          <div className="quick-cmd-group-label">Focus Music & Soundscapes</div>
          {trackActions.map((tr) => {
            const isActive = track === tr.id && audioPlaying;
            return (
              <button
                key={tr.id}
                type="button"
                className="quick-cmd-item"
                onClick={() => {
                  if (isActive) toggleAudio();
                  else selectTrack(tr.id as FocusTrackId, true);
                  notify(isActive ? `Paused ${tr.title}` : `Playing ${tr.title}`);
                  onClose();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <Headphones size={14} style={{ opacity: 0.72 }} />
                  <span>{isActive ? `Pause ${tr.title}` : `Play ${tr.title}`}</span>
                </span>
                <span className="quick-cmd-meta">{isActive ? 'Playing' : tr.tag}</span>
              </button>
            );
          })}

          <div className="quick-cmd-group-label">Preferences</div>
          <button
            type="button"
            className="quick-cmd-item"
            onClick={() => {
              onToggleTheme();
              onClose();
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} appearance</span>
            </span>
            <span className="quick-cmd-meta">Theme</span>
          </button>
        </div>
      </div>
    </div>
  );
}
