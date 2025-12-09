import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { supabase } from 'src/boot/supabase';

export interface Subscription {
  id: string;
  user_id: string;
  account_category: 'FREE' | 'PREMIUM' | 'VERIFIED_PREMIUM';
  status: 'active' | 'cancelled' | 'expired';
  billing_cycle?: string;
  expires_at?: string;
  renewal_date?: string;
  stripe_subscription_id?: string;
  created_at: string;
  updated_at: string;
}

const PLAN_PRICES = {
  FREE: 0,
  PREMIUM_MONTHLY: 9.99,
  PREMIUM_YEARLY: 89.99,
  VERIFIED_ADDON: 4.99,
  BOOST_24H: 2.99,
};

export const useSubscriptionsStore = defineStore('subscriptions', () => {
  const currentSubscription = ref<Subscription | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isActive = computed(() => currentSubscription.value?.status === 'active');

  const fetchSubscription = async (userId: string) => {
    loading.value = true;
    try {
      const { data, error: err } = await supabase
        .from('seriousconnections_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (err && err.code !== 'PGRST116') throw err; // PGRST116 = not found
      currentSubscription.value = data || null;
    } catch (err: any) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  const upgradeToPlant = async (userId: string, accountCategory: string, billingCycle: string) => {
    try {
      loading.value = true;
      const expiresAt = new Date(Date.now() + (billingCycle === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000);
      
      if (currentSubscription.value?.id) {
        // Update existing
        const { error: updateErr } = await supabase
          .from('seriousconnections_subscriptions')
          .update({
            account_category: accountCategory,
            billing_cycle: billingCycle,
            status: 'active',
            expires_at: expiresAt.toISOString(),
            renewal_date: expiresAt.toISOString(),
          })
          .eq('id', currentSubscription.value.id);
        if (updateErr) throw updateErr;
      } else {
        // Create new
        const { error: insertErr } = await supabase
          .from('seriousconnections_subscriptions')
          .insert({
            user_id: userId,
            account_category: accountCategory,
            billing_cycle: billingCycle,
            status: 'active',
            expires_at: expiresAt.toISOString(),
            renewal_date: expiresAt.toISOString(),
          });
        if (insertErr) throw insertErr;
      }

      // Update user account_category
      const { error: userErr } = await supabase
        .from('users')
        .update({ account_category: accountCategory })
        .eq('id', userId);
      if (userErr) throw userErr;

      // Verify update
      await fetchSubscription(userId);
      
      // Validate tier was actually updated
      if (currentSubscription.value?.account_category !== accountCategory) {
        throw new Error('Subscription update failed - tier not updated');
      }
      
      error.value = null;
    } catch (err: any) {
      error.value = err.message || 'Upgrade failed';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const cancelSubscription = async (userId: string) => {
    try {
      await supabase
        .from('seriousconnections_subscriptions')
        .update({ status: 'cancelled', unmatched_at: new Date().toISOString() })
        .eq('user_id', userId);

      // Downgrade to FREE
      await supabase
        .from('users')
        .update({ account_category: 'FREE' })
        .eq('id', userId);

      await fetchSubscription(userId);
    } catch (err: any) {
      error.value = err.message;
      throw err;
    }
  };

  return {
    currentSubscription,
    loading,
    error,
    isActive,
    fetchSubscription,
    upgradeToPlant,
    cancelSubscription,
    PLAN_PRICES,
  };
});

