import { defineStore } from 'pinia';
import { ref } from 'vue';
import { supabase } from 'src/boot/supabase';

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at?: string;
  created_at: string;
}

export const useMessagesStore = defineStore('messages', () => {
  const messages = ref<Message[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const messagesSentToday = ref(0);
  let subscription: any = null;

  const fetchMessages = async (conversationId: string) => {
    loading.value = true;
    try {
      const { data, error: err } = await supabase
        .from('seriousconnections_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      if (err) throw err;
      messages.value = data || [];
    } catch (err: any) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  const subscribeToMessages = (conversationId: string) => {
    // Unsubscribe previous if exists
    if (subscription) {
      subscription.unsubscribe();
    }

    subscription = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          messages.value.push(payload.new as Message);
        }
      )
      .subscribe();
  };

  const unsubscribeFromMessages = () => {
    if (subscription) {
      subscription.unsubscribe();
      subscription = null;
    }
  };

  const fetchMessagesSentToday = async (userId: string) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const { data, error: err } = await supabase
        .from('seriousconnections_messages')
        .select('id')
        .eq('sender_id', userId)
        .gte('created_at', today.toISOString());
      if (err) throw err;
      messagesSentToday.value = data?.length || 0;
    } catch (err: any) {
      error.value = err.message;
    }
  };

  const sendMessage = async (conversationId: string, senderId: string, body: string) => {
    try {
      const { error: err } = await supabase
        .from('seriousconnections_messages')
        .insert({
          conversation_id: conversationId,
          sender_id: senderId,
          body,
        });
      if (err) throw err;

      messagesSentToday.value++;

      // Update conversation last_message_at
      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', conversationId);
    } catch (err: any) {
      error.value = err.message;
      throw err;
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      await supabase
        .from('seriousconnections_messages')
        .update({ read_at: new Date().toISOString() })
        .eq('id', messageId);
    } catch (err: any) {
      error.value = err.message;
    }
  };

  return {
    messages,
    loading,
    error,
    messagesSentToday,
    fetchMessages,
    fetchMessagesSentToday,
    subscribeToMessages,
    unsubscribeFromMessages,
    sendMessage,
    markAsRead,
  };
});

