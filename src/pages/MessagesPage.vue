<template>
  <q-page class="q-pa-lg">
    <div class="text-h4 q-mb-lg">Messages</div>

    <div v-if="loading" class="text-center q-py-lg">
      <q-spinner color="primary" size="50px" />
    </div>

    <div v-else-if="!messagesStore.messages || messagesStore.messages.length === 0" class="text-center q-py-lg">
      <q-card>
        <q-card-section>
          <div class="text-body1">No messages yet. Make a match to start chatting!</div>
        </q-card-section>
      </q-card>
    </div>

    <q-list v-else bordered separator>
      <q-item
        v-for="msg in messagesStore.messages"
        :key="msg.id"
        clickable
        :to="`/chat?conversationId=${msg.conversation_id}`"
      >
        <q-item-section avatar>
          <q-avatar color="primary" text-color="white" icon="chat_bubble" />
        </q-item-section>

        <q-item-section>
          <q-item-label>Conversation {{ msg.conversation_id }}</q-item-label>
          <q-item-label caption>
            {{ msg.body }}
          </q-item-label>
        </q-item-section>

        <q-item-section side>
          <q-item-label caption>{{ formatDate(msg.created_at) }}</q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from 'src/stores/auth';
import { useMessagesStore } from 'src/stores/messages';

const authStore = useAuthStore();
const messagesStore = useMessagesStore();
const loading = ref(true);

const formatDate = (date: string) => {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

onMounted(async () => {
  if (authStore.user?.id) {
    await messagesStore.fetchMessages('all-conversations');
  }
  loading.value = false;
});
</script>
