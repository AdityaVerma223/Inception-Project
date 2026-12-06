import { fetchSubjects, upsertSubject } from './repositories/subjectsRepo';
import { fetchTasks, upsertTask } from './repositories/tasksRepo';
import { fetchTimetableSlots, upsertTimetableSlot } from './repositories/timetableRepo';
import { fetchFlashcards, upsertFlashcard } from './repositories/flashcardsRepo';
import { fetchSessionTotals, fetchUserMeta, upsertUserMeta } from './repositories/studyMetaRepo';
import type { StudyState } from './study-store';

const importedFlagKey = (userId: string) => `inception-cloud-imported:${userId}`;
const v2ProgressResetKey = (userId: string) => `inception-v2-progress-reset:${userId}`;

function hasLocalStudyData(): boolean {
  try {
    return Boolean(localStorage.getItem('inception-study-planner-v2'));
  } catch {
    return false;
  }
}

export async function syncWorkspaceOnLogin(
  userId: string,
  localState: StudyState,
): Promise<{ state: StudyState; imported: boolean }> {
  const results = await Promise.allSettled([
    fetchSubjects(userId),
    fetchTasks(userId),
    fetchTimetableSlots(userId),
    fetchFlashcards(userId),
    fetchUserMeta(userId),
    fetchSessionTotals(userId),
  ]);

  const subjects = results[0].status === 'fulfilled' ? results[0].value : localState.subjects;
  let tasks = results[1].status === 'fulfilled' ? results[1].value : localState.tasks;
  const timetable = results[2].status === 'fulfilled' ? results[2].value : localState.timetable;
  let flashcards = results[3].status === 'fulfilled' ? results[3].value : localState.flashcards;
  const meta = results[4].status === 'fulfilled' ? results[4].value : null;
  const sessionTotals =
    results[5].status === 'fulfilled'
      ? results[5].value
      : { completedSessions: 0, focusMinutesLogged: 0 };

  for (const res of results) {
    if (res.status === 'rejected') {
      console.error('[Inception cloud sync fetch error]', res.reason);
    }
  }

  let alreadyImported = false;
  let v2ResetDone = false;
  try {
    alreadyImported = localStorage.getItem(importedFlagKey(userId)) === '1';
    v2ResetDone = localStorage.getItem(v2ProgressResetKey(userId)) === '1';
  } catch {}

  const cloudHasData =
    subjects.length > 0 ||
    tasks.length > 0 ||
    timetable.length > 0 ||
    flashcards.length > 0 ||
    sessionTotals.completedSessions > 0 ||
    Boolean(meta && meta.quickNotes.trim().length > 0);

  if (cloudHasData || alreadyImported) {
    // One-time cleanup for accounts created before v2 that inherited pre-seeded t4/fc2 completion flags
    if (!v2ResetDone) {
      const updates: Promise<void>[] = [];
      tasks = tasks.map((t) => {
        if (t.id === 't4' && t.completed) {
          const resetTask = { ...t, completed: false };
          updates.push(upsertTask(userId, resetTask));
          return resetTask;
        }
        return t;
      });
      flashcards = flashcards.map((c) => {
        if (c.id === 'fc2' && c.mastery === 'mastered') {
          const resetCard = { ...c, mastery: 'learning' as const };
          updates.push(upsertFlashcard(userId, resetCard));
          return resetCard;
        }
        return c;
      });
      if (meta && (meta.completedSessions !== sessionTotals.completedSessions || meta.focusMinutesLogged !== sessionTotals.focusMinutesLogged)) {
        updates.push(
          upsertUserMeta(userId, {
            completed_sessions: sessionTotals.completedSessions,
            focus_minutes_logged: sessionTotals.focusMinutesLogged,
          }),
        );
      }
      if (updates.length > 0) {
        await Promise.allSettled(updates);
      }
      try {
        localStorage.setItem(v2ProgressResetKey(userId), '1');
      } catch {}
    }

    return {
      state: {
        subjects,
        tasks,
        timetable,
        flashcards,
        quickNotes: meta?.quickNotes ?? '',
        focusMinutesLogged: sessionTotals.focusMinutesLogged,
        completedSessions: sessionTotals.completedSessions,
      },
      imported: false,
    };
  }

  const shouldShowImportToast = hasLocalStudyData();

  await Promise.all([
    ...localState.subjects.map((s) => upsertSubject(userId, s)),
    ...localState.tasks.map((t) => upsertTask(userId, t)),
    ...localState.timetable.map((slot) => upsertTimetableSlot(userId, slot)),
    ...localState.flashcards.map((card) => upsertFlashcard(userId, card)),
    upsertUserMeta(userId, {
      quick_notes: localState.quickNotes,
      focus_minutes_logged: sessionTotals.focusMinutesLogged,
      completed_sessions: sessionTotals.completedSessions,
    }),
  ]);

  try {
    localStorage.setItem(importedFlagKey(userId), '1');
    localStorage.setItem(v2ProgressResetKey(userId), '1');
  } catch {}

  return {
    state: {
      ...localState,
      focusMinutesLogged: sessionTotals.focusMinutesLogged,
      completedSessions: sessionTotals.completedSessions,
    },
    imported: shouldShowImportToast,
  };
}
