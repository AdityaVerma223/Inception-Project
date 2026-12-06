import { supabase } from '@/lib/supabase';
import type { FlashcardItem } from '@/lib/study-store';

export async function fetchFlashcards(userId: string): Promise<FlashcardItem[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('flashcards')
    .select('client_id, subject_client_id, front, back, mastery')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.client_id,
    subjectId: row.subject_client_id,
    front: row.front,
    back: row.back,
    mastery: (row.mastery as FlashcardItem['mastery']) || 'learning',
  }));
}

export async function upsertFlashcard(userId: string, card: FlashcardItem): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('flashcards').upsert(
    {
      user_id: userId,
      client_id: card.id,
      subject_client_id: card.subjectId,
      front: card.front,
      back: card.back,
      mastery: card.mastery,
    },
    { onConflict: 'user_id,client_id' },
  );
  if (error) throw error;
}

export async function deleteFlashcard(userId: string, clientId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('flashcards')
    .delete()
    .eq('user_id', userId)
    .eq('client_id', clientId);
  if (error) throw error;
}

export async function deleteFlashcardsBySubject(userId: string, subjectClientId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('flashcards')
    .delete()
    .eq('user_id', userId)
    .eq('subject_client_id', subjectClientId);
  if (error) throw error;
}
