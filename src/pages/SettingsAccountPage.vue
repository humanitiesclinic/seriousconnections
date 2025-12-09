<template>
  <q-page class="q-pa-lg">
    <div class="text-h4 q-mb-lg">Account Settings</div>
    <div class="q-gutter-md">
      <!-- Email Section -->
      <q-card>
        <q-card-section>
          <div class="text-h6 q-mb-md">Email Address</div>
          <p class="text-body2 q-mb-md">{{ authStore.user?.email }}</p>
          <q-btn label="Change Email" outline color="primary" size="sm" />
        </q-card-section>
      </q-card>
      <!-- Password Section -->
      <q-card>
        <q-card-section>
          <div class="text-h6 q-mb-md">Password</div>
          <p class="text-body2 q-mb-md">Last changed: Never</p>
          <q-btn label="Change Password" outline color="primary" size="sm" />
        </q-card-section>
      </q-card>
      <!-- Danger Zone -->
      <q-card class="bg-red-1" style="border: 2px solid #e74c3c">
        <q-card-section>
          <div class="text-h6 q-mb-md" style="color: #e74c3c">Danger Zone</div>
          <p class="text-body2 q-mb-md">Permanently delete your account and all data</p>
          <q-btn label="Delete Account" color="negative" size="sm" />
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { useAuthStore } from 'src/stores/auth';
const authStore = useAuthStore();
</script>
