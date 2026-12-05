import { useEffect, useState, useCallback, useRef } from 'react';
import { syncWorkspaceOnLogin } from './cloud-sync';
import { deleteSubject, upsertSubject } from './repositories/subjectsRepo';
import { deleteTask, upsertTask } from './repositories/tasksRepo';
import { deleteTimetableSlot, upsertTimetableSlot } from './repositories/timetableRepo';
import { deleteFlashcard, upsertFlashcard } from './repositories/flashcardsRepo';
import { recordStudySession, upsertUserMeta } from './repositories/studyMetaRepo';

export type ConfidenceLevel = 'low' | 'medium' | 'high';
export type ImportanceLevel = 'low' | 'medium' | 'high';

export interface StudySubject {
  id: string;
  code: string;
  name: string;
  confidence: ConfidenceLevel;
  examDate: string;
  color: string;
}

export interface StudyTask {
  id: string;
  subjectId: string;
  title: string;
  dueDate: string;
  importance: ImportanceLevel;
  estimatedMinutes: number;
  completed: boolean;
}

export interface TimetableSlot {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  time: string;
  subjectId: string;
  title: string;
}

export interface FlashcardItem {
  id: string;
  subjectId: string;
  front: string;
  back: string;
  mastery: 'learning' | 'mastered';
}

export interface StudyState {
  subjects: StudySubject[];
  tasks: StudyTask[];
  timetable: TimetableSlot[];
  flashcards: FlashcardItem[];
  quickNotes: string;
  focusMinutesLogged: number;
  completedSessions: number;
}

const STORAGE_KEY = 'inception-study-planner-v1';

const DEFAULT_STATE: StudyState = {
  subjects: [
    { id: 'cs301', code: 'CS 301', name: 'Operating Systems', confidence: 'low', examDate: '2026-12-12', color: '#171717' },
    { id: 'math204', code: 'MATH 204', name: 'Linear Algebra', confidence: 'medium', examDate: '2026-12-15', color: '#3b82f6' },
    { id: 'bio112', code: 'BIO 112', name: 'Cellular Biology', confidence: 'high', examDate: '2026-12-19', color: '#10b981' },
    { id: 'hist210', code: 'HIST 210', name: 'Modern World History', confidence: 'medium', examDate: '2026-12-22', color: '#8b5cf6' },
  ],
  tasks: [
    { id: 't1', subjectId: 'cs301', title: 'Deadlocks & Virtual Memory Lab', dueDate: '2026-11-30', importance: 'high', estimatedMinutes: 90, completed: false },
    { id: 't2', subjectId: 'math204', title: 'Eigenvalues Problem Set 6', dueDate: '2026-12-01', importance: 'high', estimatedMinutes: 60, completed: false },
    { id: 't3', subjectId: 'bio112', title: 'Metabolic Pathways Flashcards', dueDate: '2026-12-03', importance: 'medium', estimatedMinutes: 45, completed: false },
    { id: 't4', subjectId: 'hist210', title: 'Primary Source Essay Outline', dueDate: '2026-12-04', importance: 'medium', estimatedMinutes: 50, completed: true },
  ],
  timetable: [
    { id: 's1', day: 'Mon', time: '09:00', subjectId: 'cs301', title: 'Deep Systems Review' },
    { id: 's2', day: 'Mon', time: '14:00', subjectId: 'math204', title: 'Linear Algebra Practice' },
    { id: 's3', day: 'Tue', time: '10:30', subjectId: 'bio112', title: 'Active Recall Block' },
    { id: 's4', day: 'Wed', time: '11:00', subjectId: 'cs301', title: 'Past Paper Timed Drill' },
    { id: 's5', day: 'Thu', time: '15:00', subjectId: 'hist210', title: 'Archive Essay Draft' },
    { id: 's6', day: 'Fri', time: '09:30', subjectId: 'math204', title: 'Theorem Proofs Sync' },
  ],
  flashcards: [
    {
      id: 'fc1',
      subjectId: 'cs301',
      front: 'What four Coffman conditions must all hold simultaneously for deadlock?',
      back: 'Mutual exclusion, Hold and wait, No preemption, and Circular wait.',
      mastery: 'learning',
    },
    {
      id: 'fc2',
      subjectId: 'math204',
      front: 'When is a square matrix A orthogonally diagonalizable?',
      back: 'If and only if A is symmetric (A = A^T) over the real numbers.',
      mastery: 'mastered',
    },
    {
      id: 'fc3',
      subjectId: 'bio112',
      front: 'Where in a eukaryotic cell does the Citric Acid Cycle take place?',
      back: 'Inside the mitochondrial matrix.',
      mastery: 'learning',
    },
  ],
  quickNotes: 'Key goal this week: clear virtual memory lab before Wednesday timed drill.',
  focusMinutesLogged: 420,
  completedSessions: 14,
};

export function computePriorityScore(task: StudyTask, subject?: StudySubject): number {
  const impWeight = task.importance === 'high' ? 40 : task.importance === 'medium' ? 24 : 12;
  const confBoost = subject?.confidence === 'low' ? 30 : subject?.confidence === 'medium' ? 18 : 8;
  const daysLeft = Math.max(0, Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / 86400000));
  const urgency = Math.max(4, 30 - Math.min(26, daysLeft * 4));
  return Math.min(99, impWeight + confBoost + urgency);
}

function loadInitialState(): StudyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    return {
      subjects: Array.isArray(parsed.subjects) && parsed.subjects.length ? parsed.subjects : DEFAULT_STATE.subjects,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : DEFAULT_STATE.tasks,
      timetable: Array.isArray(parsed.timetable) ? parsed.timetable : DEFAULT_STATE.timetable,
      flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : DEFAULT_STATE.flashcards,
      quickNotes: typeof parsed.quickNotes === 'string' ? parsed.quickNotes : DEFAULT_STATE.quickNotes,
      focusMinutesLogged: typeof parsed.focusMinutesLogged === 'number' ? parsed.focusMinutesLogged : DEFAULT_STATE.focusMinutesLogged,
      completedSessions: typeof parsed.completedSessions === 'number' ? parsed.completedSessions : DEFAULT_STATE.completedSessions,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface UseStudyStoreOptions {
  userId?: string | null;
  onError?: (msg: string) => void;
  onImported?: () => void;
}

export function useStudyStore(options: UseStudyStoreOptions = {}) {
  const { userId = null, onError, onImported } = options;
  const [state, setState] = useState<StudyState>(loadInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const notesTimerRef = useRef<number | null>(null);

  // Guest mode persists directly to localStorage; never delete localStorage automatically.
  useEffect(() => {
    if (userId) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state, userId]);

  // On sign-in: load cloud data or import local data once; on sign-out: restore guest localStorage.
  useEffect(() => {
    if (!userId) {
      setState(loadInitialState());
      return;
    }
    let cancelled = false;

    syncWorkspaceOnLogin(userId, loadInitialState())
      .then(({ state: synced, imported }) => {
        if (cancelled) return;
        setState(synced);
        if (imported && onImported) onImported();
      })
      .catch(() => {
        if (!cancelled) onError?.('Could not load cloud workspace. Showing local data.');
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const runCloud = useCallback(
    (task: Promise<void>) => {
      if (!userId) return;
      task.catch(() => {
        onError?.('Sync error — change saved locally in this session.');
      });
    },
    [userId, onError],
  );

  const addSubject = useCallback((code: string, name: string, confidence: ConfidenceLevel, examDate: string, color: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const nextSubject: StudySubject = {
      id: `sub-${Date.now()}`,
      code: code.trim() || 'COURSE',
      name: trimmed,
      confidence,
      examDate,
      color,
    };
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, nextSubject],
    }));
    if (userId) runCloud(upsertSubject(userId, nextSubject));
  }, [userId, runCloud]);

  const cycleSubjectConfidence = useCallback((id: string) => {
    const order: ConfidenceLevel[] = ['low', 'medium', 'high'];
    const current = stateRef.current.subjects.find((s) => s.id === id);
    const nextConf = current ? order[(order.indexOf(current.confidence) + 1) % order.length] : 'medium';
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, confidence: nextConf } : s)),
    }));
    if (userId && current) runCloud(upsertSubject(userId, { ...current, confidence: nextConf }));
  }, [userId, runCloud]);

  const removeSubject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
      tasks: prev.tasks.filter((t) => t.subjectId !== id),
      timetable: prev.timetable.filter((slot) => slot.subjectId !== id),
      flashcards: prev.flashcards.filter((card) => card.subjectId !== id),
    }));
    if (userId) runCloud(deleteSubject(userId, id));
  }, [userId, runCloud]);

  const addTask = useCallback((subjectId: string, title: string, dueDate: string, importance: ImportanceLevel, estimatedMinutes: number) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const nextTask: StudyTask = {
      id: `task-${Date.now()}`,
      subjectId,
      title: trimmed,
      dueDate,
      importance,
      estimatedMinutes,
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      tasks: [nextTask, ...prev.tasks],
    }));
    if (userId) runCloud(upsertTask(userId, nextTask));
  }, [userId, runCloud]);

  const toggleTask = useCallback((id: string) => {
    const current = stateRef.current.tasks.find((t) => t.id === id);
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
    if (userId && current) runCloud(upsertTask(userId, { ...current, completed: !current.completed }));
  }, [userId, runCloud]);

  const cycleTaskImportance = useCallback((id: string) => {
    const order: ImportanceLevel[] = ['low', 'medium', 'high'];
    const current = stateRef.current.tasks.find((t) => t.id === id);
    const nextImp = current ? order[(order.indexOf(current.importance) + 1) % order.length] : 'medium';
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, importance: nextImp } : t)),
    }));
    if (userId && current) runCloud(upsertTask(userId, { ...current, importance: nextImp }));
  }, [userId, runCloud]);

  const removeTask = useCallback((id: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
    if (userId) runCloud(deleteTask(userId, id));
  }, [userId, runCloud]);

  const addTimetableSlot = useCallback((day: TimetableSlot['day'], time: string, subjectId: string, title: string) => {
    if (!title.trim()) return;
    const nextSlot: TimetableSlot = { id: `slot-${Date.now()}`, day, time, subjectId, title: title.trim() };
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable, nextSlot],
    }));
    if (userId) runCloud(upsertTimetableSlot(userId, nextSlot));
  }, [userId, runCloud]);

  const removeTimetableSlot = useCallback((id: string) => {
    setState((prev) => ({ ...prev, timetable: prev.timetable.filter((s) => s.id !== id) }));
    if (userId) runCloud(deleteTimetableSlot(userId, id));
  }, [userId, runCloud]);

  const addFlashcard = useCallback((subjectId: string, front: string, back: string) => {
    if (!front.trim() || !back.trim()) return;
    const nextCard: FlashcardItem = {
      id: `fc-${Date.now()}`,
      subjectId,
      front: front.trim(),
      back: back.trim(),
      mastery: 'learning',
    };
    setState((prev) => ({
      ...prev,
      flashcards: [nextCard, ...prev.flashcards],
    }));
    if (userId) runCloud(upsertFlashcard(userId, nextCard));
  }, [userId, runCloud]);

  const toggleFlashcardMastery = useCallback((id: string) => {
    const current = stateRef.current.flashcards.find((f) => f.id === id);
    const nextMastery = current?.mastery === 'learning' ? 'mastered' : 'learning';
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((f) =>
        f.id === id ? { ...f, mastery: nextMastery } : f
      ),
    }));
    if (userId && current) runCloud(upsertFlashcard(userId, { ...current, mastery: nextMastery }));
  }, [userId, runCloud]);

  const removeFlashcard = useCallback((id: string) => {
    setState((prev) => ({ ...prev, flashcards: prev.flashcards.filter((f) => f.id !== id) }));
    if (userId) runCloud(deleteFlashcard(userId, id));
  }, [userId, runCloud]);

  const setQuickNotes = useCallback((notes: string) => {
    setState((prev) => ({ ...prev, quickNotes: notes }));
    if (!userId) return;
    if (notesTimerRef.current) window.clearTimeout(notesTimerRef.current);
    notesTimerRef.current = window.setTimeout(() => {
      runCloud(upsertUserMeta(userId, { quick_notes: notes }));
    }, 500);
  }, [userId, runCloud]);

  const logFocusSession = useCallback((minutes: number) => {
    const nextMinutes = stateRef.current.focusMinutesLogged + minutes;
    const nextSessions = stateRef.current.completedSessions + 1;
    setState((prev) => ({
      ...prev,
      focusMinutesLogged: nextMinutes,
      completedSessions: nextSessions,
    }));
    if (userId) {
      runCloud(
        Promise.all([
          recordStudySession(userId, minutes),
          upsertUserMeta(userId, {
            focus_minutes_logged: nextMinutes,
            completed_sessions: nextSessions,
          }),
        ]).then(() => undefined),
      );
    }
  }, [userId, runCloud]);

  return {
    state,
    addSubject,
    cycleSubjectConfidence,
    removeSubject,
    addTask,
    toggleTask,
    cycleTaskImportance,
    removeTask,
    addTimetableSlot,
    removeTimetableSlot,
    addFlashcard,
    toggleFlashcardMastery,
    removeFlashcard,
    setQuickNotes,
    logFocusSession,
  };
}
