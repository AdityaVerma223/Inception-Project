import { supabase } from '@/lib/supabase';

export interface UserStudyMeta {
  theme?: 'light' | 'dark';
  quickNotes: string;
  focusMinutesLogged: number;
  completedSessions: number;
}

export async function fetchUserMeta(userId: string): Promise<UserStudyMeta | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('user_settings')
    .select('theme, quick_notes, focus_minutes_logged, completed_sessions')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    theme: data.theme === 'dark' || data.theme === 'light' ? data.theme : undefined,
    quickNotes: data.quick_notes ?? '',
    focusMinutesLogged: data.focus_minutes_logged ?? 0,
    completedSessions: data.completed_sessions ?? 0,
  };
}

export async function upsertUserMeta(
  userId: string,
  patch: Partial<{
    theme: 'light' | 'dark';
    quick_notes: string;
    focus_minutes_logged: number;
    completed_sessions: number;
  }>,
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('user_settings')
    .upsert({ user_id: userId, ...patch }, { onConflict: 'user_id' });
  if (error) throw error;
}

export async function recordStudySession(userId: string, minutes: number): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('study_sessions').insert({
    user_id: userId,
    minutes: Math.max(1, Math.round(minutes)),
  });
  if (error) throw error;
}

export async function fetchSessionTotals(
  userId: string,
): Promise<{ completedSessions: number; focusMinutesLogged: number }> {
  if (!supabase) return { completedSessions: 0, focusMinutesLogged: 0 };
  const { data, error } = await supabase
    .from('study_sessions')
    .select('minutes')
    .eq('user_id', userId);
  if (error) throw error;
  const rows = data ?? [];
  const focusMinutesLogged = rows.reduce(
    (sum, row) => sum + (typeof row.minutes === 'number' ? Math.max(0, row.minutes) : 0),
    0,
  );
  return {
    completedSessions: rows.length,
    focusMinutesLogged,
  };
}
