import { useRef, useState } from 'react';
import {
  Check,
  Clock,
  Headphones,
  Maximize2,
  Monitor,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Smartphone,
  Sun,
  Tablet,
  Volume2,
} from 'lucide-react';
import { CONTENT, type RouteId, type StudySectionSlug } from '@/content';
import { useSectionEntrance } from '@/hooks/useSectionEntrance';
import { BrandMark } from '@/components/shell/BrandMark';
import { LiquidGlassOrb, type FluidAgentOrbState } from '@/components/liquid-glass-orb';
import { computePriorityScore } from '@/lib/study-store';
import { useStudyRuntime } from '@/lib/study-context';
import { focusAudio, type FocusTrackId } from '@/lib/focus-audio';

interface StandoutSectionProps {
  onNavigate: (route: RouteId, section?: StudySectionSlug) => void;
  ready?: boolean;
}

const STATE_MAP: Record<string, FluidAgentOrbState> = {
  Idle: 'idle',
  Focusing: 'listening',
  Review: 'thinking',
  Recall: 'searching',
  Break: 'speaking',
  Done: 'success',
  Paused: 'error',
};

/**
 * Standout Interactive Showcase matching reactdrops.dev's standout-section:
 * - Features official <LiquidGlassOrb /> responding to state pills & live generative focus music
 * - Fully interactive Timer, Music, Tasks, and Schedule tabs synced with the workspace store
 */
export function StandoutSection({ onNavigate, ready = true }: StandoutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionEntrance(sectionRef, undefined, ready);
  const {
    store,
    focusSecondsLeft,
    focusRunning,
    toggleTimer,
    resetTimer,
    orbState,
    setOrbState,
    track,
    audioPlaying,
    volume,
    selectTrack,
    toggleAudio,
    setVolume,
    startTaskFocus,
    notify,
  } = useStudyRuntime();

  const [activeStateChip, setActiveStateChip] = useState<(typeof CONTENT.standout.viewer.states)[number]>('Idle');
  const [activeTab, setActiveTab] = useState<(typeof CONTENT.standout.viewer.tabs)[number]>('Timer');
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [replayKey, setReplayKey] = useState(0);
  const [quickTask, setQuickTask] = useState('');

  const { state, toggleTask, addTask } = store;

  const rankedTasks = [...state.tasks]
    .map((t) => {
      const sub = state.subjects.find((s) => s.id === t.subjectId);
      return { task: t, sub, score: computePriorityScore(t, sub) };
    })
    .sort((a, b) => Number(a.task.completed) - Number(b.task.completed) || b.score - a.score);

  const mins = Math.floor(focusSecondsLeft / 60).toString().padStart(2, '0');
  const secs = (focusSecondsLeft % 60).toString().padStart(2, '0');
  const activeTrackMeta = CONTENT.focusModes.tracks.find((t) => t.id === track);

  return (
    <section ref={sectionRef} id="standout" className="dummy-scroll-section standout-section">
      <div className="standout-layout">
        <div className="standout-copy standout-copy--compact" data-entry-item>
          <p>{CONTENT.standout.subtitle}</p>
          <button
            type="button"
            className="standout-all-drops"
            onClick={() => onNavigate('study', 'overview')}
          >
            {CONTENT.standout.cta}
          </button>
        </div>

        <div className="standout-interface standout-interface--viewer" data-entry-item>
          <div className="standout-viewer-window">
            <div className="standout-viewer-navbar">
              <div className="standout-viewer-brand">
                <BrandMark className="standout-viewer-mark" style={{ width: '1.2em', height: '1.2em' }} />
                <span>{CONTENT.brand.name}</span>
              </div>

              <div className="standout-viewer-nav-links">
                <button
                  type="button"
                  style={{ border: 0, background: 'transparent', font: 'inherit', color: 'inherit', cursor: 'pointer' }}
                  onClick={() => onNavigate('study', 'overview')}
                >
                  Study Hub
                </button>
                <button
                  type="button"
                  style={{ border: 0, background: 'transparent', font: 'inherit', color: 'inherit', cursor: 'pointer' }}
                  onClick={() => onNavigate('study', 'soundscapes')}
                >
                  Focus Music
                </button>
              </div>

              <div className="standout-viewer-search">
                <Search size={13} aria-hidden="true" />
                <span>{CONTENT.nav.searchPlaceholder}</span>
              </div>

              <div className="standout-viewer-pill">
                <span>{state.completedSessions} sessions</span>
              </div>

              <div className="standout-viewer-pill is-theme-only" style={{ width: '2.6em', padding: 0, justifyContent: 'center' }}>
                <Sun size={13} aria-hidden="true" />
              </div>
            </div>

            <div className="standout-viewer-body">
              <aside className="standout-viewer-sidebar" aria-label="Module navigation">
                <span className="standout-viewer-sidebar-label">{CONTENT.standout.viewer.sidebarIntroLabel}</span>
                <button
                  type="button"
                  style={{ border: 0, background: 'transparent', font: 'inherit', color: 'inherit', padding: 0, textAlign: 'left', cursor: 'pointer' }}
                  onClick={() => onNavigate('study', 'overview')}
                >
                  {CONTENT.standout.viewer.sidebarIntroLink}
                </button>

                <span className="standout-viewer-sidebar-label is-catalog-label">
                  {CONTENT.standout.viewer.sidebarCatalogLabel}
                </span>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45em', width: '100%' }}>
                  <span className="standout-viewer-category" style={{ fontSize: '0.82em', opacity: 0.72 }}>
                    DEEP FOCUS <small>2</small>
                  </span>
                  <button
                    type="button"
                    className={activeTab === 'Timer' ? 'standout-viewer-current' : ''}
                    style={activeTab !== 'Timer' ? { border: 0, background: 'transparent', textAlign: 'left', color: 'inherit', padding: 0, cursor: 'pointer', font: 'inherit' } : undefined}
                    onClick={() => setActiveTab('Timer')}
                  >
                    Liquid Focus Orb
                  </button>
                  <button
                    type="button"
                    className={activeTab === 'Music' ? 'standout-viewer-current' : ''}
                    style={activeTab !== 'Music' ? { border: 0, background: 'transparent', textAlign: 'left', color: 'inherit', padding: 0, cursor: 'pointer', font: 'inherit' } : undefined}
                    onClick={() => setActiveTab('Music')}
                  >
                    Focus Soundscapes
                  </button>
                  <span className="standout-viewer-category" style={{ fontSize: '0.82em', opacity: 0.72, marginTop: '0.6em' }}>
                    PLANNING <small>2</small>
                  </span>
                  <button
                    type="button"
                    className={activeTab === 'Tasks' ? 'standout-viewer-current' : ''}
                    style={activeTab !== 'Tasks' ? { border: 0, background: 'transparent', textAlign: 'left', color: 'inherit', padding: 0, cursor: 'pointer', font: 'inherit' } : undefined}
                    onClick={() => setActiveTab('Tasks')}
                  >
                    Task Priority
                  </button>
                  <button
                    type="button"
                    className={activeTab === 'Schedule' ? 'standout-viewer-current' : ''}
                    style={activeTab !== 'Schedule' ? { border: 0, background: 'transparent', textAlign: 'left', color: 'inherit', padding: 0, cursor: 'pointer', font: 'inherit' } : undefined}
                    onClick={() => setActiveTab('Schedule')}
                  >
                    Weekly Schedule
                  </button>
                </div>
              </aside>

              <div className="standout-viewer-document">
                <header className="standout-viewer-header">
                  <h3>{CONTENT.standout.viewer.title}</h3>
                  <p>{CONTENT.standout.viewer.description}</p>
                </header>

                <div className="standout-viewer-toolbar">
                  <div className="standout-viewer-tabs" role="tablist">
                    {CONTENT.standout.viewer.tabs.map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab}
                        className={`standout-viewer-tab ${activeTab === tab ? 'is-active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <div className="standout-viewer-tools">
                    <button
                      type="button"
                      className="standout-viewer-tool is-copy"
                      onClick={toggleAudio}
                      title="Toggle focus audio"
                    >
                      <Headphones size={13} aria-hidden="true" />
                      <span>{audioPlaying ? activeTrackMeta?.title : 'Play music'}</span>
                    </button>

                    <button
                      type="button"
                      className="standout-viewer-tool"
                      aria-label="Reset timer"
                      onClick={() => {
                        resetTimer();
                        setActiveStateChip('Idle');
                        setReplayKey((k) => k + 1);
                      }}
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                    </button>

                    <div className="standout-viewer-devices" style={{ display: 'inline-flex', borderRadius: '0.6em', overflow: 'hidden' }}>
                      <button
                        type="button"
                        className="standout-viewer-tool"
                        style={{
                          borderRadius: 0,
                          background: device === 'desktop' ? 'color-mix(in srgb, var(--viewer-ink) 16%, var(--viewer-background))' : undefined,
                        }}
                        aria-label="Desktop preview"
                        onClick={() => setDevice('desktop')}
                      >
                        <Monitor size={13} />
                      </button>
                      <button
                        type="button"
                        className="standout-viewer-tool"
                        style={{
                          borderRadius: 0,
                          background: device === 'tablet' ? 'color-mix(in srgb, var(--viewer-ink) 16%, var(--viewer-background))' : undefined,
                        }}
                        aria-label="Tablet preview"
                        onClick={() => setDevice('tablet')}
                      >
                        <Tablet size={13} />
                      </button>
                      <button
                        type="button"
                        className="standout-viewer-tool"
                        style={{
                          borderRadius: 0,
                          background: device === 'mobile' ? 'color-mix(in srgb, var(--viewer-ink) 16%, var(--viewer-background))' : undefined,
                        }}
                        aria-label="Mobile preview"
                        onClick={() => setDevice('mobile')}
                      >
                        <Smartphone size={13} />
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  className="standout-viewer-preview"
                  style={{
                    maxWidth: device === 'mobile' ? '340px' : device === 'tablet' ? '520px' : '100%',
                    marginInline: 'auto',
                    transition: 'max-width 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {activeTab === 'Timer' && (
                    <>
                      <div className="standout-viewer-preview-actions">
                        <button
                          type="button"
                          className="standout-viewer-tool"
                          onClick={toggleTimer}
                        >
                          {focusRunning ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
                          <span>{focusRunning ? `${mins}:${secs}` : CONTENT.standout.viewer.replayLabel}</span>
                        </button>
                        <button
                          type="button"
                          className="standout-viewer-tool"
                          aria-label="Open full study hub"
                          onClick={() => onNavigate('study', 'focus-timer')}
                        >
                          <Maximize2 size={13} aria-hidden="true" />
                        </button>
                      </div>

                      <div
                        key={replayKey}
                        className="standout-viewer-orb"
                      >
                        <LiquidGlassOrb
                          state={audioPlaying || focusRunning ? 'thinking' : orbState}
                          thinkingAnimation="ripples"
                          preset="monochrome"
                          getAudioLevel={() => focusAudio.getAudioLevel()}
                          animateEntrance={false}
                        />
                      </div>

                      <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600, fontSize: '1.15em', letterSpacing: '-0.02em', marginTop: '0.2em' }}>
                        {mins}:{secs} {audioPlaying ? `· ${activeTrackMeta?.title}` : ''}
                      </div>

                      <div className="standout-viewer-states">
                        {CONTENT.standout.viewer.states.map((st) => (
                          <button
                            key={st}
                            type="button"
                            className={`standout-viewer-state-btn ${activeStateChip === st ? 'is-active' : ''}`}
                            onClick={() => {
                              setActiveStateChip(st);
                              setOrbState(STATE_MAP[st] ?? 'idle');
                            }}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {activeTab === 'Music' && (
                    <div style={{ width: '100%', display: 'grid', gap: '0.6em', padding: '0.2em 0' }}>
                      <div className="standout-viewer-row-head">
                        <span style={{ fontWeight: 600 }}>Focus Soundscapes</span>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88em', color: 'var(--viewer-muted)' }}>
                          <Volume2 size={13} />
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.02}
                            value={volume}
                            onChange={(e) => setVolume(Number(e.target.value))}
                            aria-label="Soundscape volume"
                            style={{ width: 88, accentColor: 'currentColor' }}
                          />
                        </label>
                      </div>
                      {CONTENT.focusModes.tracks.map((tr) => {
                        const isPlaying = track === tr.id && audioPlaying;
                        return (
                          <button
                            key={tr.id}
                            type="button"
                            className={`standout-viewer-item-row ${isPlaying ? 'is-active' : ''}`}
                            onClick={() => {
                              if (isPlaying) toggleAudio();
                              else selectTrack(tr.id as FocusTrackId, true);
                            }}
                          >
                            <span className="standout-viewer-item-copy">
                              <strong style={{ fontWeight: 600 }}>{tr.title}</strong>
                              <span style={{ fontSize: '0.85em', color: 'var(--viewer-muted)' }}>
                                {tr.subtitle}
                              </span>
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4em', fontSize: '0.85em', flexShrink: 0 }}>
                              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                              {isPlaying ? 'Playing' : tr.tag}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {activeTab === 'Tasks' && (
                    <div style={{ width: '100%', display: 'grid', gap: '0.55em', padding: '0.2em 0' }}>
                      <form
                        className="standout-viewer-task-form"
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!quickTask.trim()) return;
                          addTask(state.subjects[0]?.id ?? '', quickTask, '2026-12-01', 'high', 45);
                          notify(`Added "${quickTask.trim()}"`);
                          setQuickTask('');
                        }}
                      >
                        <input
                          value={quickTask}
                          onChange={(e) => setQuickTask(e.target.value)}
                          placeholder="Quick add study task..."
                          aria-label="Quick add study task"
                          className="standout-viewer-task-input"
                        />
                        <button type="submit" className="standout-viewer-tool">
                          <Plus size={12} />
                          <span>Add</span>
                        </button>
                      </form>

                      {rankedTasks.slice(0, 4).map(({ task, sub, score }) => (
                        <div
                          key={task.id}
                          className="standout-viewer-task-row"
                          style={{ opacity: task.completed ? 0.55 : 1 }}
                        >
                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className="standout-viewer-task-toggle"
                          >
                            <Check size={13} style={{ opacity: task.completed ? 1 : 0.25, flexShrink: 0 }} />
                            <span style={{ textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</span>
                          </button>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6em', flexShrink: 0 }}>
                            <span style={{ fontSize: '0.84em', color: 'var(--viewer-muted)' }}>
                              {sub?.code} · {score}
                            </span>
                            <button
                              type="button"
                              className="standout-viewer-tool"
                              title="Focus on this task"
                              aria-label={`Focus on ${task.title}`}
                              onClick={() => {
                                startTaskFocus(task.id);
                                setActiveTab('Timer');
                              }}
                            >
                              <Play size={11} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'Schedule' && (
                    <div style={{ width: '100%', display: 'grid', gap: '0.55em', padding: '0.2em 0' }}>
                      {state.timetable.slice(0, 4).map((slot) => (
                        <div key={slot.id} className="standout-viewer-schedule-row">
                          <span style={{ fontWeight: 500 }}>{slot.title}</span>
                          <span style={{ fontSize: '0.85em', color: 'var(--viewer-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.45em', flexShrink: 0 }}>
                            <Clock size={12} /> {slot.day} {slot.time}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <aside className="standout-viewer-outline" aria-label="On this page">
                <span style={{ color: 'var(--viewer-ink)', fontWeight: 500, marginBottom: '0.2em' }}>
                  {CONTENT.standout.viewer.outlineTitle}
                </span>
                {CONTENT.standout.viewer.outlineLinks.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </aside>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
