import { supabase } from '@/lib/supabase';
import { upsertByClientId } from './clientIdUpsert';
import type { ImportanceLevel, StudyTask } from '@/lib/study-store';

export async function fetchTasks(userId: string): Promise<StudyTask[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('tasks')
    .select('id, client_id, subject_client_id, title, due_date, importance, est_min, completed, status')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.client_id ?? row.id,
    subjectId: row.subject_client_id || 'cs301',
    title: row.title,
    dueDate: typeof row.due_date === 'string' ? row.due_date.slice(0, 10) : '',
    importance: (row.importance as ImportanceLevel) || 'medium',
    estimatedMinutes: row.est_min || 45,
    completed: Boolean(row.completed ?? row.status === 'done'),
  }));
}

export async function upsertTask(userId: string, task: StudyTask): Promise<void> {
  await upsertByClientId('tasks', userId, task.id, {
    subject_client_id: task.subjectId,
    title: task.title,
    type: 'assignment',
    due_date: task.dueDate || new Date().toISOString().slice(0, 10),
    est_min: Math.max(1, task.estimatedMinutes),
    importance: task.importance,
    status: task.completed ? 'done' : 'pending',
    completed: task.completed,
    completed_at: task.completed ? new Date().toISOString() : null,
  });
}

export async function deleteTask(userId: string, clientId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('user_id', userId)
    .eq('client_id', clientId);
  if (error) throw error;
}

export async function deleteTasksBySubject(userId: string, subjectClientId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('user_id', userId)
    .eq('subject_client_id', subjectClientId);
  if (error) throw error;
}
