<template>
  <q-page class="q-pa-lg">
    <div class="text-h4 q-mb-lg">Discover</div>

    <div v-if="loading" class="text-center q-py-lg">
      <q-spinner color="primary" size="50px" />
      <div class="text-body1 q-mt-md">Loading profiles...</div>
    </div>

    <div v-else-if="!canViewMore" class="text-center q-py-lg">
      <q-card class="q-mt-md" style="border: 2px solid #ffc107">
        <q-card-section>
          <div class="text-h6">Daily profile view limit reached</div>
          <div class="text-body2 q-mt-md">
            You've viewed {{ profileStore.profileViewsToday }} profiles today. Upgrade to PREMIUM for 50 daily views.
          </div>
          <q-btn
            to="/settings/billing"
            label="Upgrade Now"
            color="primary"
            class="q-mt-md"
          />
        </q-card-section>
      </q-card>
    </div>

    <div v-else-if="currentIndex >= profiles.length" class="text-center q-py-lg">
      <q-card>
        <q-card-section>
          <div class="text-h6">No more profiles available</div>
          <q-btn label="Refresh" color="primary" @click="reload" class="q-mt-md" />
        </q-card-section>
      </q-card>
    </div>

    <div v-else class="row justify-center">
      <q-card style="max-width: 500px; width: 100%">
        <!-- View Limit Warning -->
        <q-banner
          v-if="authStore.user?.account_category === 'FREE' && viewsRemaining <= 3"
          class="bg-warning text-white"
        >
          ⚠️ {{ viewsRemaining }} profile view{{ viewsRemaining !== 1 ? 's' : '' }} remaining today
        </q-banner>

        <!-- Profile Photo -->
        <div class="relative" style="background: #f5f5f5; height: 400px; overflow: hidden">
          <q-img
            v-if="currentProfile?.photos?.length"
            :src="currentProfile.photos[0].photo_url"
            alt="Profile"
            style="height: 100%; width: 100%; object-fit: cover"
          />
          <div v-else class="column items-center justify-center full-height text-grey-7">
            <q-icon name="image" size="80px" />
            <div class="q-mt-md">No photo</div>
          </div>
        </div>

        <!-- Profile Info -->
        <q-card-section>
          <div class="text-h6">
            {{ currentProfile?.full_name }}, {{ currentProfile?.age }}
          </div>
          <div class="text-body2 text-grey-7">{{ currentProfile?.location }}</div>

          <div v-if="currentProfile?.bio" class="q-mt-md text-body2">
            {{ currentProfile.bio }}
          </div>

          <div v-if="currentProfile?.values_json?.core_values" class="q-mt-md">
            <div class="text-caption text-weight-bold text-grey-7">Values:</div>
            <div class="text-body2">{{ currentProfile.values_json.core_values }}</div>
          </div>

          <q-chip
            v-if="currentProfile?.relationship_intent"
            class="q-mt-md"
            :label="currentProfile.relationship_intent"
          />
        </q-card-section>

        <!-- Action Buttons -->
        <q-card-section class="row gap">
          <q-btn
            icon="close"
            label="Pass"
            color="grey-8"
            outline
            size="lg"
            class="col"
            @click="pass"
          />
          <q-btn
            icon="favorite"
            label="Like"
            color="warning"
            unelevated
            size="lg"
            class="col"
            :loading="liking"
            @click="like"
          />
        </q-card-section>

        <!-- Match Notification -->
        <q-card-section v-if="matchNotification" class="bg-positive text-white text-center">
          🎉 It's a match!
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from 'src/stores/auth';
import { useProfileStore } from 'src/stores/profile';
import { useMatchesStore } from 'src/stores/matches';
import { canViewProfile, getViewsRemaining } from 'src/services/featureGating';
import { supabase } from 'src/boot/supabase';

const authStore = useAuthStore();
const profileStore = useProfileStore();
const matchesStore = useMatchesStore();

const profiles = ref<any[]>([]);
const currentIndex = ref(0);
const loading = ref(true);
const liking = ref(false);
const matchNotification = ref(false);

const canViewMore = computed(() => {
  const category = (authStore.user?.account_category as any) || 'FREE';
  return canViewProfile(category, profileStore.profileViewsToday);
});

const viewsRemaining = computed(() => {
  const category = (authStore.user?.account_category as any) || 'FREE';
  return getViewsRemaining(category, profileStore.profileViewsToday);
});

const currentProfile = computed(() => {
  if (currentIndex.value < profiles.value.length) {
    return profiles.value[currentIndex.value];
  }
  return null;
});

const loadProfiles = async () => {
  if (!authStore.user?.id) return;
  loading.value = true;
  try {
    await profileStore.fetchDiscoverProfiles(authStore.user.id, 50);

    const profilesWithPhotos = await Promise.all(
      profileStore.discoverProfiles.map(async (profile) => {
        const { data: photos } = await supabase
          .from('seriousconnections_profile_photos')
          .select('*')
          .eq('user_id', profile.user_id);
        return { ...profile, photos: photos || [] };
      })
    );

    profiles.value = profilesWithPhotos;
  } finally {
    loading.value = false;
  }
};

const like = async () => {
  if (!currentProfile.value || !authStore.user?.id) return;
  liking.value = true;
  try {
    const result = await matchesStore.createLike(authStore.user.id, currentProfile.value.user_id);
    if (result.matched) {
      matchNotification.value = true;
      setTimeout(() => (matchNotification.value = false), 2000);
    }
    currentIndex.value++;
  } catch (err) {
    console.error('Like failed:', err);
  } finally {
    liking.value = false;
  }
};

const pass = () => {
  if (authStore.user?.id) {
    profileStore.recordProfileView(authStore.user.id);
  }
  currentIndex.value++;
};

const reload = () => {
  currentIndex.value = 0;
  loadProfiles();
};

onMounted(async () => {
  if (authStore.user?.id) {
    await profileStore.fetchProfileViewsToday(authStore.user.id);
  }
  loadProfiles();
});
</script>
