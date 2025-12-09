<template>
  <q-page class="column items-center justify-center" style="min-height: 100vh; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
    <div class="text-center text-white">
      <div class="text-h3 q-mb-md font-weight-bold">Serious Connections</div>
      <div class="text-h6 q-mb-lg">Find Your Meaningful Match</div>
      
      <div class="q-gutter-md" style="max-width: 300px">
        <router-link to="/auth/login" class="no-underline">
          <q-btn label="Login" color="white" text-color="primary" size="lg" class="full-width" />
        </router-link>
        
        <router-link to="/auth/signup" class="no-underline">
          <q-btn label="Sign Up" color="primary" size="lg" class="full-width" />
        </router-link>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts"></script>
