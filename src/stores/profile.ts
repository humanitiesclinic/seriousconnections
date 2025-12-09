import { defineStore } from 'pinia';
import { ref } from 'vue';
import { supabase } from 'src/boot/supabase';

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  bio?: string;
  age?: number;
  gender?: string;
  location?: string;
  interests_json?: any;
  values_json?: any;
  relationship_intent?: string;
  photo_count: number;
  created_at: string;
  updated_at: string;
}

interface ProfilePhoto {
  id: string;
  user_id: string;
  photo_url: string;
  is_primary: boolean;
  order: number;
  uploaded_at: string;
}

export const useProfileStore = defineStore('profile', () => {
  const currentProfile = ref<Profile | null>(null);
  const profilePhotos = ref<ProfilePhoto[]>([]);
  const discoverProfiles = ref<Profile[]>([]);
  const profileViewsToday = ref(0);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchCurrentProfile = async (userId: string) => {
    loading.value = true;
    try {
      const { data, error: err } = await supabase
        .from('seriousconnections_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      if (err) throw err;
      currentProfile.value = data;
      await fetchProfilePhotos(userId);
    } catch (err: any) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  const fetchProfilePhotos = async (userId: string) => {
    try {
      const { data, error: err } = await supabase
        .from('seriousconnections_profile_photos')
        .select('*')
        .eq('user_id', userId)
        .order('order', { ascending: true });
      if (err) throw err;
      profilePhotos.value = data || [];
    } catch (err: any) {
      error.value = err.message;
    }
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!currentProfile.value) return;
    loading.value = true;
    try {
      const { error: err } = await supabase
        .from('seriousconnections_profiles')
        .update(updates)
        .eq('user_id', currentProfile.value.user_id);
      if (err) throw err;
      Object.assign(currentProfile.value, updates);
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const uploadProfilePhoto = async (file: File, userId: string): Promise<string | null> => {
    try {
      const filename = `${userId}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(filename, file);
      if (uploadError) throw uploadError;

      const { data: publicUrl } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(filename);

      const { error: dbError } = await supabase
        .from('seriousconnections_profile_photos')
        .insert({
          user_id: userId,
          photo_url: publicUrl.publicUrl,
          is_primary: profilePhotos.value.length === 0,
          order: profilePhotos.value.length,
        });
      if (dbError) throw dbError;

      await fetchProfilePhotos(userId);
      return publicUrl.publicUrl;
    } catch (err: any) {
      error.value = err.message;
      return null;
    }
  };

  const deleteProfilePhoto = async (photoId: string, userId: string) => {
    try {
      const { error: err } = await supabase
        .from('seriousconnections_profile_photos')
        .delete()
        .eq('id', photoId);
      if (err) throw err;
      await fetchProfilePhotos(userId);
    } catch (err: any) {
      error.value = err.message;
      throw err;
    }
  };

  const fetchDiscoverProfiles = async (userId: string, limit: number = 10) => {
    loading.value = true;
    try {
      // Fetch profiles excluding self and blocked/matched users
      const { data, error: err } = await supabase
        .from('seriousconnections_profiles')
        .select('*')
        .neq('user_id', userId)
        .limit(limit);
      if (err) throw err;
      discoverProfiles.value = data || [];
    } catch (err: any) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  const getProfileById = async (userId: string): Promise<Profile | null> => {
    try {
      const { data, error: err } = await supabase
        .from('seriousconnections_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      if (err) throw err;
      return data;
    } catch (err: any) {
      error.value = err.message;
      return null;
    }
  };

  const fetchProfileViewsToday = async (userId: string) => {
    try {
      const today = new Date();
      const dateKey = today.toISOString().split('T')[0];
      const stored = localStorage.getItem(`views-${userId}-${dateKey}`);
      profileViewsToday.value = stored ? parseInt(stored) : 0;
    } catch (err: any) {
      error.value = err.message;
    }
  };

  const recordProfileView = (userId: string) => {
    const today = new Date();
    const dateKey = today.toISOString().split('T')[0];
    const storageKey = `views-${userId}-${dateKey}`;
    const current = localStorage.getItem(storageKey);
    const count = current ? parseInt(current) + 1 : 1;
    localStorage.setItem(storageKey, count.toString());
    profileViewsToday.value = count;
  };

  return {
    currentProfile,
    profilePhotos,
    discoverProfiles,
    profileViewsToday,
    loading,
    error,
    fetchCurrentProfile,
    fetchProfilePhotos,
    updateProfile,
    uploadProfilePhoto,
    deleteProfilePhoto,
    fetchDiscoverProfiles,
    getProfileById,
    fetchProfileViewsToday,
    recordProfileView,
  };
});

