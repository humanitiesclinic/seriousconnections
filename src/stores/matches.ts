import { defineStore } from 'pinia';
import { ref } from 'vue';
import { supabase } from 'src/boot/supabase';

export interface Match {
  id: string;
  user_a_id: string;
  user_b_id: string;
  status: 'pending' | 'accepted' | 'blocked';
  matched_at: string;
  unmatched_at?: string;
}

export const useMatchesStore = defineStore('matches', () => {
  const userMatches = ref<Match[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchMatches = async (userId: string) => {
    loading.value = true;
    try {
      const { data, error: err } = await supabase
        .from('seriousconnections_matches')
        .select('*')
        .or(`user_a_id.eq.${userId},user_b_id.eq.${userId}`)
        .eq('status', 'accepted')
        .order('matched_at', { ascending: false });
      if (err) throw err;
      userMatches.value = data || [];
    } catch (err: any) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  const createLike = async (currentUserId: string, targetUserId: string) => {
    try {
      // Check if target liked current user (mutual like = match)
      const { data: reverseMatch, error: reverseError } = await supabase
        .from('seriousconnections_matches')
        .select('*')
        .eq('user_a_id', targetUserId)
        .eq('user_b_id', currentUserId)
        .eq('status', 'pending')
        .single();

      if (reverseMatch) {
        // Mutual match - accept it
        const { error: updateError } = await supabase
          .from('seriousconnections_matches')
          .update({ status: 'accepted', matched_at: new Date().toISOString() })
          .eq('id', reverseMatch.id);
        if (updateError) throw updateError;

        // Create conversation
        const { error: convError } = await supabase
          .from('seriousconnections_conversations')
          .insert({ match_id: reverseMatch.id });
        if (convError) throw convError;

        return { matched: true, matchId: reverseMatch.id };
      } else {
        // Create pending match
        const { data: newMatch, error: insertError } = await supabase
          .from('seriousconnections_matches')
          .insert({
            user_a_id: currentUserId,
            user_b_id: targetUserId,
            status: 'pending',
          })
          .select()
          .single();
        if (insertError) throw insertError;
        return { matched: false, matchId: newMatch.id };
      }
    } catch (err: any) {
      error.value = err.message;
      throw err;
    }
  };

  const passProfile = async (currentUserId: string, targetUserId: string) => {
    // Optionally log pass actions; for now, just skip
    return true;
  };

  const unMatch = async (matchId: string) => {
    try {
      const { error: err } = await supabase
        .from('seriousconnections_matches')
        .update({ status: 'blocked', unmatched_at: new Date().toISOString() })
        .eq('id', matchId);
      if (err) throw err;
      await fetchMatches(matchId); // Refresh
    } catch (err: any) {
      error.value = err.message;
      throw err;
    }
  };

  return {
    userMatches,
    loading,
    error,
    fetchMatches,
    createLike,
    passProfile,
    unMatch,
  };
});

