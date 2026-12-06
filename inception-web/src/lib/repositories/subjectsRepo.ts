import { supabase } from '@/lib/supabase';
import { upsertByClientId } from './clientIdUpsert';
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
  await upsertByClientId('subjects', userId, subject.id, {
    code: subject.code,
    name: subject.name,
    confidence: subject.confidence,
    exam_date: subject.examDate,
    color: subject.color,
  });
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function deleteSubject(userId: string, clientId: string): Promise<void> {
  if (!supabase) return;
  const query = supabase.from('subjects').delete().eq('user_id', userId);
  const { error } = UUID_RE.test(clientId)
    ? await query.or(`client_id.eq.${clientId},id.eq.${clientId}`)
    : await query.eq('client_id', clientId);
  if (error) throw error;
}
