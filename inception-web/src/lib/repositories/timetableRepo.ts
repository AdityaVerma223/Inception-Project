import { supabase } from '@/lib/supabase';
import type { TimetableSlot } from '@/lib/study-store';

export async function fetchTimetableSlots(userId: string): Promise<TimetableSlot[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('timetable_slots')
    .select('client_id, day, time, subject_client_id, title')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.client_id,
    day: row.day as TimetableSlot['day'],
    time: row.time,
    subjectId: row.subject_client_id,
    title: row.title,
  }));
}

export async function upsertTimetableSlot(userId: string, slot: TimetableSlot): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('timetable_slots').upsert(
    {
      user_id: userId,
      client_id: slot.id,
      day: slot.day,
      time: slot.time,
      subject_client_id: slot.subjectId,
      title: slot.title,
    },
    { onConflict: 'user_id,client_id' },
  );
  if (error) throw error;
}

export async function deleteTimetableSlot(userId: string, clientId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('timetable_slots')
    .delete()
    .eq('user_id', userId)
    .eq('client_id', clientId);
  if (error) throw error;
}

export async function deleteTimetableBySubject(userId: string, subjectClientId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('timetable_slots')
    .delete()
    .eq('user_id', userId)
    .eq('subject_client_id', subjectClientId);
  if (error) throw error;
}
