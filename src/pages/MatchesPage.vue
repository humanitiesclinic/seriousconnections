<template>
  <q-page class="q-pa-lg">
    <div class="text-h4 q-mb-lg">Your Matches</div>

    <div v-if="loading" class="text-center q-py-lg">
      <q-spinner color="primary" size="50px" />
    </div>

    <div v-else-if="!matchesStore.userMatches || matchesStore.userMatches.length === 0" class="text-center q-py-lg">
      <q-card>
        <q-card-section>
          <div class="text-body1">No matches yet. Keep discovering!</div>
        </q-card-section>
      </q-card>
    </div>

    <q-list v-else bordered separator>
      <q-item
        v-for="match in matchesStore.userMatches"
        :key="match.id"
        clickable
        :to="`/messages?matchId=${match.id}`"
      >
        <q-item-section avatar>
          <q-avatar color="primary" text-color="white" icon="person" />
        </q-item-section>

        <q-item-section>
          <q-item-label>Match ID: {{ match.id }}</q-item-label>
          <q-item-label caption>
            Matched on {{ formatDate(match.matched_at) }}
          </q-item-label>
        </q-item-section>

        <q-item-section side>
          <q-icon name="chat_bubble" color="primary" />
        </q-item-section>
      </q-item>
    </q-list>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from 'src/stores/auth';
import { useMatchesStore } from 'src/stores/matches';

const authStore = useAuthStore();
const matchesStore = useMatchesStore();
const loading = ref(true);

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

onMounted(async () => {
  if (authStore.user?.id) {
    await matchesStore.fetchMatches(authStore.user.id);
  }
  loading.value = false;
});
</script>
