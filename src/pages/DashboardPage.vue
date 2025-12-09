<template>
  <q-page class="q-pa-lg">
    <div class="text-h4 q-mb-lg">Welcome Back!</div>
    <q-row class="q-gutter-md">
      <q-col xs="12" sm="6" md="3">
        <router-link to="/discover" class="no-underline">
          <q-card class="cursor-pointer hover-card" @mouseenter="hoverCard = 'discover'" @mouseleave="hoverCard = ''">
            <q-card-section>
              <div class="text-h6">🔍 Discover</div>
              <div class="text-body2 text-grey-7">Browse profiles & like</div>
            </q-card-section>
          </q-card>
        </router-link>
      </q-col>

      <q-col xs="12" sm="6" md="3">
        <router-link to="/matches" class="no-underline">
          <q-card class="cursor-pointer hover-card">
            <q-card-section>
              <div class="text-h6">💕 Matches</div>
              <div class="text-body2 text-grey-7">Your connections</div>
            </q-card-section>
          </q-card>
        </router-link>
      </q-col>

      <q-col xs="12" sm="6" md="3">
        <router-link to="/messages" class="no-underline">
          <q-card class="cursor-pointer hover-card">
            <q-card-section>
              <div class="text-h6">💬 Messages</div>
              <div class="text-body2 text-grey-7">Chat with matches</div>
            </q-card-section>
          </q-card>
        </router-link>
      </q-col>

      <q-col xs="12" sm="6" md="3">
        <router-link to="/profile/edit" class="no-underline">
          <q-card class="cursor-pointer hover-card">
            <q-card-section>
              <div class="text-h6">👤 Profile</div>
              <div class="text-body2 text-grey-7">Edit your info</div>
            </q-card-section>
          </q-card>
        </router-link>
      </q-col>
    </q-row>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const hoverCard = ref('');
</script>

<style scoped lang="scss">
.hover-card {
  transition: all 0.3s ease;
  &:hover {
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
    transform: translateY(-4px);
  }
}
</style>
