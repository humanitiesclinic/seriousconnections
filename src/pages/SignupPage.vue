<template>
  <q-page class="column items-center justify-center" style="min-height: 100vh">
    <div class="q-gutter-md" style="max-width: 400px; width: 100%">
      <q-card>
        <q-card-section class="text-center">
          <div class="text-h5 q-mb-lg">Sign Up</div>
        </q-card-section>

        <q-separator />

        <q-card-section>
          <form @submit.prevent="handleSignup" class="q-gutter-md">
            <q-input
              v-model="email"
              label="Email"
              type="email"
              outlined
              dense
              required
            />

            <q-input
              v-model="password"
              label="Password"
              type="password"
              outlined
              dense
              required
            />

            <q-input
              v-model="confirmPassword"
              label="Confirm Password"
              type="password"
              outlined
              dense
              required
              :error="password !== confirmPassword"
              error-message="Passwords do not match"
            />

            <q-btn
              type="submit"
              label="Sign Up"
              color="primary"
              unelevated
              size="lg"
              class="full-width"
              :loading="loading"
              :disable="password !== confirmPassword"
            />
          </form>
        </q-card-section>

        <q-separator />

        <q-card-section class="text-center">
          <p class="q-ma-none">
            Already have an account?
            <router-link to="/auth/login" class="text-primary">Login</router-link>
          </p>
        </q-card-section>

        <q-card-section v-if="error" class="text-negative text-center">
          {{ error }}
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from 'src/stores/auth';
import { useQuasar } from 'quasar';

const router = useRouter();
const authStore = useAuthStore();
const $q = useQuasar();

const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const error = ref('');

const handleSignup = async () => {
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match';
    return;
  }

  loading.value = true;
  error.value = '';
  try {
    await authStore.signup(email.value, password.value);
    router.push('/auth/signup-wizard');
  } catch (err: any) {
    error.value = err.message || 'Signup failed';
    $q.notify({
      type: 'negative',
      message: error.value,
      position: 'top',
    });
  } finally {
    loading.value = false;
  }
};
</script>
