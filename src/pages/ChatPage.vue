<template>
  <q-page class="column">
    <!-- Chat Header -->
    <div class="bg-primary text-white q-pa-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <span class="q-ml-md">Conversation</span>
    </div>

    <!-- Messages List -->
    <q-scroll-area class="col">
      <div v-if="loading" class="text-center q-py-lg">
        <q-spinner color="primary" size="40px" />
      </div>
      <div v-else-if="!messages || messages.length === 0" class="text-center q-py-lg text-grey-7">
        No messages yet. Start a conversation!
      </div>
      <div v-else class="q-pa-md">
        <div
          v-for="msg in messages"
          :key="msg.message_id"
          :class="['q-mb-md', msg.sender_id === authStore.user?.id ? 'text-right' : 'text-left']"
        >
          <q-chat-message
            :name="msg.sender_id === authStore.user?.id ? 'You' : 'Match'"
            :avatar="msg.sender_id === authStore.user?.id ? '' : 'https://via.placeholder.com/40'"
            :text="[msg.message_text]"
            :sent="msg.sender_id === authStore.user?.id"
            :stamp="formatTime(msg.sent_at)"
          />
        </div>
      </div>
    </q-scroll-area>

    <!-- Message Input -->
    <q-card flat class="q-mt-auto">
      <q-card-section class="q-pa-none">
        <div class="row items-center q-gutter-md q-pa-md">
          <q-input
            v-model="newMessage"
            placeholder="Type a message..."
            outlined
            dense
            class="col"
            @keyup.enter="sendMessage"
          />
          <q-btn
            icon="send"
            color="primary"
            round
            dense
            @click="sendMessage"
            :disable="!newMessage.trim() || sending"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from 'src/stores/auth';
import { useMessagesStore } from 'src/stores/messages';

const route = useRoute();
const authStore = useAuthStore();
const messagesStore = useMessagesStore();

const loading = ref(true);
const sending = ref(false);
const newMessage = ref('');
const messages = ref<any[]>([]);

const conversationId = computed(() => route.query.conversationId as string);

const formatTime = (date: string) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const sendMessage = async () => {
  if (!newMessage.value.trim()) return;

  sending.value = true;
  try {
    await messagesStore.sendMessage(conversationId.value, authStore.user?.id || '', newMessage.value);
    newMessage.value = '';
    await loadMessages();
  } catch (err) {
    console.error('Failed to send message:', err);
  } finally {
    sending.value = false;
  }
};

const loadMessages = async () => {
  if (conversationId.value && authStore.user?.id) {
    await messagesStore.fetchMessages(conversationId.value);
    messages.value = messagesStore.messages || [];
  }
};

onMounted(async () => {
  await loadMessages();
  loading.value = false;
});
</script>
