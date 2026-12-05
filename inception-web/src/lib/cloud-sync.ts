import { fetchSubjects, upsertSubject } from './repositories/subjectsRepo';
import { fetchTasks, upsertTask } from './repositories/tasksRepo';
import { fetchTimetableSlots, upsertTimetableSlot } from './repositories/timetableRepo';
import { fetchFlashcards, upsertFlashcard } from './repositories/flashcardsRepo';
import { fetchUserMeta, upsertUserMeta } from './repositories/studyMetaRepo';
import type { StudyState } from './study-store';

const importedFlagKey = (userId: string) => `inception-cloud-imported:${userId}`;

function hasLocalStudyData(): boolean {
  try {
    return Boolean(localStorage.getItem('inception-study-planner-v1'));
  } catch {
    return false;
  }
}

export async function syncWorkspaceOnLogin(
  userId: string,
  localState: StudyState,
): Promise<{ state: StudyState; imported: boolean }> {
  const [subjects, tasks, timetable, flashcards, meta] = await Promise.all([
    fetchSubjects(userId),
    fetchTasks(userId),
    fetchTimetableSlots(userId),
    fetchFlashcards(userId),
    fetchUserMeta(userId),
  ]);

  const cloudHasData =
    subjects.length > 0 ||
    tasks.length > 0 ||
    timetable.length > 0 ||
    flashcards.length > 0 ||
    Boolean(meta && (meta.completedSessions > 0 || meta.quickNotes.trim().length > 0));

  if (cloudHasData) {
    return {
      state: {
        subjects: subjects.length ? subjects : localState.subjects,
        tasks,
        timetable,
        flashcards,
        quickNotes: meta?.quickNotes ?? '',
        focusMinutesLogged: meta?.focusMinutesLogged ?? 0,
        completedSessions: meta?.completedSessions ?? 0,
      },
      imported: false,
    };
  }

  let alreadyImported = false;
  try {
    alreadyImported = localStorage.getItem(importedFlagKey(userId)) === '1';
  } catch {}

  if (!alreadyImported && hasLocalStudyData()) {
    await Promise.all([
      ...localState.subjects.map((s) => upsertSubject(userId, s)),
      ...localState.tasks.map((t) => upsertTask(userId, t)),
      ...localState.timetable.map((slot) => upsertTimetableSlot(userId, slot)),
      ...localState.flashcards.map((card) => upsertFlashcard(userId, card)),
      upsertUserMeta(userId, {
        quick_notes: localState.quickNotes,
        focus_minutes_logged: localState.focusMinutesLogged,
        completed_sessions: localState.completedSessions,
      }),
    ]);

    try {
      localStorage.setItem(importedFlagKey(userId), '1');
    } catch {}

    return { state: localState, imported: true };
  }

  return { state: localState, imported: false };
}
