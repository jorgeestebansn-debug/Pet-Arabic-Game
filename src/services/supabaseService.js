import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

let sessionPromise = null;

export async function ensurePlayerSession() {
  if (!supabase) return null;

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData?.session?.user) {
      return sessionData.session.user;
    }

    if (!sessionPromise) {
      sessionPromise = supabase.auth
        .signInAnonymously()
        .then(({ data, error }) => {
          if (error) return null;
          return data?.user || null;
        })
        .catch(() => null)
        .finally(() => {
          sessionPromise = null;
        });
    }

    return await sessionPromise;
  } catch {
    return null;
  }
}

export async function loadCloudSave() {
  const user = await ensurePlayerSession();
  if (!supabase || !user) return null;

  try {
    const { data, error } = await supabase
      .from('player_saves')
      .select('save_state, updated_at')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error || !data?.save_state) return null;
    return data.save_state;
  } catch {
    return null;
  }
}

export async function syncCloudSave(gameState) {
  const user = await ensurePlayerSession();
  if (!supabase || !user || !gameState) return false;

  try {
    const { error } = await supabase.from('player_saves').upsert(
      {
        user_id: user.id,
        pet_type: gameState.petId || 'fox',
        pet_name: gameState.petName || '',
        level: gameState.level || 1,
        xp: gameState.xp || 0,
        coins: gameState.coins || 0,
        learned_vocab_count: (gameState.learnedVocab || []).length,
        save_state: gameState,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    return !error;
  } catch {
    return false;
  }
}
