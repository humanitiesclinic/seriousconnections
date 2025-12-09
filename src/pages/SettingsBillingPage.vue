<template>
  <q-page class="q-pa-lg">
    <div class="text-h4 q-mb-lg">Billing & Subscription</div>

    <!-- Current Plan -->
    <q-card v-if="subscriptionStore.currentSubscription" class="bg-blue-1 q-mb-lg" style="border: 2px solid #2196f3">
      <q-card-section>
        <div class="text-h6 q-mb-md">Current Plan: {{ subscriptionStore.currentSubscription.account_category }}</div>
        <p v-if="subscriptionStore.currentSubscription.expires_at" class="text-body2 q-mb-md">
          Expires: {{ new Date(subscriptionStore.currentSubscription.expires_at).toLocaleDateString() }}
        </p>
      </q-card-section>
    </q-card>

    <!-- Plans Grid -->
    <q-row class="q-col-gutter-lg q-mb-lg">
      <!-- Free Plan -->
      <q-col xs="12" sm="6" md="4">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Free</div>
            <div class="text-h5 q-mb-md">$0<span class="text-body2">/month</span></div>
            <ul class="q-pl-md q-mb-lg">
              <li>✓ 1 message per match</li>
              <li>✓ 10 profile views/day</li>
              <li>✓ Basic profile</li>
              <li>✗ No ads removed</li>
            </ul>
            <q-btn label="Current Plan" color="primary" :disable="subscriptionStore.currentSubscription?.account_category === 'FREE'" class="full-width" />
          </q-card-section>
        </q-card>
      </q-col>

      <!-- Premium Plan -->
      <q-col xs="12" sm="6" md="4">
        <q-card style="transform: scale(1.05)">
          <q-card-section class="bg-orange text-white">
            <div class="text-caption font-weight-bold">POPULAR</div>
          </q-card-section>
          <q-card-section>
            <div class="text-h6 q-mb-md">Premium</div>
            <div class="text-h5 q-mb-md" style="color: #ffa630">$9.99<span class="text-body2">/month</span></div>
            <ul class="q-pl-md q-mb-lg">
              <li>✓ Unlimited messaging</li>
              <li>✓ 50 profile views/day</li>
              <li>✓ Priority in search</li>
              <li>✓ No ads</li>
            </ul>
            <q-btn label="Upgrade" color="warning" @click="upgradeToPremium('monthly')" :loading="processing" class="full-width" />
          </q-card-section>
        </q-card>
      </q-col>

      <!-- Verified Premium -->
      <q-col xs="12" sm="6" md="4">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Verified Premium</div>
            <div class="text-h5 q-mb-md">$14.98<span class="text-body2">/month</span></div>
            <ul class="q-pl-md q-mb-lg">
              <li>✓ Everything in Premium</li>
              <li>✓ Verified badge</li>
              <li>✓ Highest priority</li>
            </ul>
            <q-btn label="Upgrade" color="primary" @click="upgradeToPremium('monthly', true)" :loading="processing" class="full-width" />
          </q-card-section>
        </q-card>
      </q-col>
    </q-row>

    <!-- Payment Methods -->
    <q-card class="q-mb-lg">
      <q-card-section>
        <div class="text-h6 q-mb-md">Payment Method</div>
        <p class="text-body2 q-mb-md">Payments processed via Stripe (test mode)</p>
        <q-btn label="Add Payment Method" color="primary" />
      </q-card-section>
    </q-card>

    <!-- Messages -->
    <div v-if="successMessage" class="text-positive q-pa-md bg-positive" style="opacity: 0.1">{{ successMessage }}</div>
    <div v-if="paymentError" class="text-negative q-pa-md bg-negative" style="opacity: 0.1">{{ paymentError }}</div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from 'src/stores/auth';
import { useSubscriptionsStore } from 'src/stores/subscriptions';
import { processPayment } from 'src/services/stripeService';

const authStore = useAuthStore();
const subscriptionStore = useSubscriptionsStore();
const processing = ref(false);
const paymentError = ref('');
const successMessage = ref('');

const upgradeToPremium = async (cycle: string, verified: boolean = false) => {
  if (!authStore.user?.id || !authStore.user.email) return;
  processing.value = true;
  paymentError.value = '';
  successMessage.value = '';

  try {
    const category = verified ? 'VERIFIED_PREMIUM' : 'PREMIUM';
    const priceId = verified ? 'price_verified' : `price_premium_${cycle}`;
    const result = await processPayment(authStore.user.email, priceId, category);

    if (!result.success) throw new Error(result.error || 'Payment failed');

    await subscriptionStore.upgradeToPlant(authStore.user.id, category, cycle);

    successMessage.value = `✓ Successfully upgraded to ${category}!`;
    setTimeout(() => { successMessage.value = ''; }, 5000);
  } catch (err: any) {
    paymentError.value = err.message || 'Upgrade failed';
  } finally {
    processing.value = false;
  }
};

onMounted(() => {
  if (authStore.user?.id) {
    subscriptionStore.fetchSubscription(authStore.user.id);
  }
});
</script>
