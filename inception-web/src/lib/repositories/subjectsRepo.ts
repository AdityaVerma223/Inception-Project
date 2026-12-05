import { supabase } from '@/lib/supabase';
import type { ConfidenceLevel, StudySubject } from '@/lib/study-store';

export async function fetchSubjects(userId: string): Promise<StudySubject[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('subjects')
    .select('id, client_id, code, name, confidence, exam_date, color')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.client_id ?? row.id,
    code: row.code || 'COURSE',
    name: row.name,
    confidence: (row.confidence as ConfidenceLevel) || 'medium',
    examDate: row.exam_date || '',
    color: row.color || '#171717',
  }));
}

export async function upsertSubject(userId: string, subject: StudySubject): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('subjects').upsert(
    {
      user_id: userId,
      client_id: subject.id,
      code: subject.code,
      name: subject.name,
      confidence: subject.confidence,
      exam_date: subject.examDate,
      color: subject.color,
    },
    { onConflict: 'user_id,client_id' },
  );
  if (error) throw error;
}

export async function deleteSubject(userId: string, clientId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('subjects')
    .delete()
    .eq('user_id', userId)
    .eq('client_id', clientId);
  if (error) throw error;
}
