<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-toolbar-title>Serious Connections</q-toolbar-title>
        <q-btn flat round dense icon="account_circle" @click="goToProfile" />
        <q-btn flat round dense icon="exit_to_app" @click="logout" />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from 'src/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const goToProfile = () => {
  router.push('/profile/edit');
};

const logout = async () => {
  await authStore.logout();
  router.push('/');
};
</script>

<style scoped>
.bg-primary {
  background-color: #0d7377;
}

.text-white {
  color: white;
}
</style>
