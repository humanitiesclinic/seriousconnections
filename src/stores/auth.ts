import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { supabase } from 'src/boot/supabase';

interface User {
  id: string;
  email: string;
  phone?: string;
  account_category: string;
  created_at: string;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const session = ref<any>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!session.value);

  const checkAuthSession = async () => {
    loading.value = true;
    try {
      const { data, error: err } = await supabase.auth.getSession();
      if (err) throw err;
      session.value = data.session;
      if (data.session) {
        await fetchUser(data.session.user.id);
      }
    } catch (err: any) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  const fetchUser = async (userId: string) => {
    try {
      const { data, error: err } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
      if (err) throw err;
      user.value = data;
    } catch (err: any) {
      error.value = err.message;
    }
  };

  const signup = async (email: string, password: string) => {
    loading.value = true;
    error.value = null;
    try {
      const { data, error: err } = await supabase.auth.signUp({
        email,
        password,
      });
      if (err) throw err;
      session.value = data.session;
      return data;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const login = async (email: string, password: string) => {
    loading.value = true;
    error.value = null;
    try {
      const { data, error: err } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (err) throw err;
      session.value = data.session;
      await fetchUser(data.session.user.id);
      return data;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const logout = async () => {
    loading.value = true;
    error.value = null;
    try {
      const { error: err } = await supabase.auth.signOut();
      if (err) throw err;
      session.value = null;
      user.value = null;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const resetPassword = async (email: string) => {
    loading.value = true;
    error.value = null;
    try {
      const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/#/auth/reset-password`,
      });
      if (err) throw err;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    user,
    session,
    loading,
    error,
    isAuthenticated,
    checkAuthSession,
    fetchUser,
    signup,
    login,
    logout,
    resetPassword,
  };
});

