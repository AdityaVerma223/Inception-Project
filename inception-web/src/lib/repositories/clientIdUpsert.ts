import { supabase } from '@/lib/supabase';

/**
 * Persists a user-scoped row identified by `(user_id, client_id)` without
 * relying on PostgREST `ON CONFLICT (user_id, client_id)`, which Postgres
 * rejects (`42P10`) when the backing unique index is partial (`WHERE client_id IS NOT NULL`).
 */
export async function upsertByClientId(
  table: 'subjects' | 'tasks',
  userId: string,
  clientId: string,
  payload: Record<string, unknown>,
): Promise<void> {
  if (!supabase) return;

  const { data: existing, error: lookupError } = await supabase
    .from(table)
    .select('id')
    .eq('user_id', userId)
    .eq('client_id', clientId)
    .maybeSingle();

  if (lookupError) throw lookupError;

  if (existing?.id) {
    const { error } = await supabase
      .from(table)
      .update(payload)
      .eq('id', existing.id)
      .eq('user_id', userId);
    if (error) throw error;
    return;
  }

  const { error: insertError } = await supabase.from(table).insert({
    user_id: userId,
    client_id: clientId,
    ...payload,
  });

  // Recover cleanly if a concurrent session inserted the same client_id first.
  if (insertError?.code === '23505') {
    const { error: retryError } = await supabase
      .from(table)
      .update(payload)
      .eq('user_id', userId)
      .eq('client_id', clientId);
    if (retryError) throw retryError;
    return;
  }

  if (insertError) throw insertError;
}
