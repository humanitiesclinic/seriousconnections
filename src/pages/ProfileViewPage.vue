<template>
  <q-page class="q-pa-lg">
    <q-btn label="Back" icon="arrow_back" flat @click="$router.back()" class="q-mb-lg" />
    <q-card v-if="profile">
      <q-card-section class="text-h5">{{ profile.full_name }}</q-card-section>
      <q-separator />
      <q-card-section>
        <div class="q-mb-md"><strong>Age:</strong> {{ profile.age }}</div>
        <div class="q-mb-md"><strong>Location:</strong> {{ profile.location }}</div>
        <div class="q-mb-md"><strong>Bio:</strong> {{ profile.bio }}</div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useProfileStore } from 'src/stores/profile';

const route = useRoute();
const profileStore = useProfileStore();
const profile = ref<any>(null);

onMounted(async () => {
  const userId = route.params.userId as string;
  if (userId) {
    profile.value = await profileStore.getProfileById(userId);
  }
});
</script>
