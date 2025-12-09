<template>
  <q-page class="q-pa-lg">
    <div class="text-h4 q-mb-lg">Edit Profile</div>

    <q-card v-if="loading" class="q-pa-lg text-center">
      <q-spinner color="primary" />
      <div class="q-mt-md">Loading profile...</div>
    </q-card>

    <div v-else>
      <q-card class="q-mb-lg">
        <q-card-section class="q-gutter-md">
          <!-- Full Name -->
          <q-input v-model="form.fullName" label="Full Name *" outlined dense />
          <div v-if="errors.fullName" class="text-negative text-caption">{{ errors.fullName }}</div>

          <!-- Bio -->
          <q-input v-model="form.bio" label="Bio" outlined dense type="textarea" counter maxlength="500" rows="4" />
          <div class="text-caption text-grey-7">{{ form.bio?.length || 0 }}/500 characters</div>

          <!-- Age -->
          <q-input v-model.number="form.age" label="Age *" outlined dense type="number" :min="18" :max="120" />
          <div v-if="errors.age" class="text-negative text-caption">{{ errors.age }}</div>

          <!-- Gender -->
          <q-select v-model="form.gender" :options="['M', 'F', 'Other']" label="Gender *" outlined dense />
          <div v-if="errors.gender" class="text-negative text-caption">{{ errors.gender }}</div>

          <!-- Location -->
          <q-input v-model="form.location" label="Location" outlined dense />

          <!-- Relationship Intent -->
          <q-select v-model="form.intent" :options="['single', 'couple', 'mentor']" label="What are you looking for? *" outlined dense />
          <div v-if="errors.intent" class="text-negative text-caption">{{ errors.intent }}</div>

          <!-- Core Values -->
          <q-input v-model="form.values" label="Core Values" outlined dense type="textarea" counter maxlength="300" rows="3" />
          <div class="text-caption text-grey-7">{{ form.values?.length || 0 }}/300 characters</div>

          <!-- Interests -->
          <q-input v-model="form.interests" label="Interests" outlined dense type="textarea" counter maxlength="300" rows="3" />
          <div class="text-caption text-grey-7">{{ form.interests?.length || 0 }}/300 characters</div>
        </q-card-section>
      </q-card>

      <!-- Photos Section -->
      <q-card class="q-mb-lg">
        <q-card-section>
          <div class="text-h6 q-mb-md">Profile Photos</div>
          <div v-if="profileStore.profilePhotos.length" class="q-mb-lg">
            <q-img v-for="photo in profileStore.profilePhotos" :key="photo.id" :src="photo.photo_url" style="max-width: 150px; max-height: 150px" class="q-mr-md q-mb-md cursor-pointer" @click="deletePhoto(photo.id)" />
          </div>
          <q-file v-model="photoFile" label="Add Photo (max 5MB)" accept="image/*" @update:model-value="handlePhotoUpload" />
          <div v-if="uploadError" class="text-negative q-mt-md">{{ uploadError }}</div>
          <div v-if="uploading" class="text-grey-7 q-mt-md">Uploading...</div>
        </q-card-section>
      </q-card>

      <!-- Buttons -->
      <div class="row q-gutter-md">
        <q-btn label="Cancel" color="grey-8" outline @click="$router.back()" />
        <q-btn label="Save Profile" color="primary" :loading="saving" @click="saveProfile" />
      </div>

      <div v-if="submitError" class="text-negative q-mt-lg q-pa-md bg-negative" style="opacity: 0.1">{{ submitError }}</div>
      <div v-if="successMessage" class="text-positive q-mt-lg q-pa-md bg-positive" style="opacity: 0.1">{{ successMessage }}</div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from 'src/stores/auth';
import { useProfileStore } from 'src/stores/profile';
import { useQuasar } from 'quasar';

const authStore = useAuthStore();
const profileStore = useProfileStore();
const $q = useQuasar();

const loading = ref(true);
const saving = ref(false);
const uploading = ref(false);
const submitError = ref('');
const uploadError = ref('');
const successMessage = ref('');
const photoFile = ref<File | null>(null);

const form = ref({
  fullName: '',
  bio: '',
  age: 25,
  gender: '',
  location: '',
  intent: '',
  values: '',
  interests: '',
});

const errors = ref({
  fullName: '',
  age: '',
  gender: '',
  intent: '',
});

const validateForm = (): boolean => {
  errors.value = { fullName: '', age: '', gender: '', intent: '' };
  let isValid = true;
  if (!form.value.fullName?.trim()) { errors.value.fullName = 'Full name required'; isValid = false; }
  if (!form.value.age || form.value.age < 18 || form.value.age > 120) { errors.value.age = 'Age must be 18-120'; isValid = false; }
  if (!form.value.gender) { errors.value.gender = 'Gender required'; isValid = false; }
  if (!form.value.intent) { errors.value.intent = 'Relationship intent required'; isValid = false; }
  return isValid;
};

const saveProfile = async () => {
  if (!validateForm() || !authStore.user?.id) return;
  saving.value = true;
  submitError.value = '';
  successMessage.value = '';
  try {
    await profileStore.updateProfile({
      full_name: form.value.fullName,
      bio: form.value.bio,
      age: form.value.age,
      gender: form.value.gender,
      location: form.value.location,
      relationship_intent: form.value.intent,
      values_json: { core_values: form.value.values },
      interests_json: { interests: form.value.interests },
    });
    successMessage.value = 'Profile saved!';
    setTimeout(() => { successMessage.value = ''; }, 3000);
  } catch (err: any) {
    submitError.value = err.message || 'Save failed';
  } finally {
    saving.value = false;
  }
};

const handlePhotoUpload = async () => {
  if (!photoFile.value || !authStore.user?.id) return;
  if (photoFile.value.size > 5 * 1024 * 1024) { uploadError.value = 'Max 5MB'; return; }
  if (profileStore.profilePhotos.length >= 5) { uploadError.value = 'Max 5 photos'; return; }
  uploading.value = true;
  uploadError.value = '';
  try {
    await profileStore.uploadProfilePhoto(photoFile.value, authStore.user.id);
    photoFile.value = null;
  } catch (err: any) {
    uploadError.value = err.message || 'Upload failed';
  } finally {
    uploading.value = false;
  }
};

const deletePhoto = async (photoId: string) => {
  if (!authStore.user?.id) return;
  try {
    await profileStore.deleteProfilePhoto(photoId, authStore.user.id);
  } catch (err: any) {
    submitError.value = 'Delete failed';
  }
};

onMounted(async () => {
  if (!authStore.user?.id) return;
  try {
    await profileStore.fetchCurrentProfile(authStore.user.id);
    if (profileStore.currentProfile) {
      const p = profileStore.currentProfile;
      form.value = {
        fullName: p.full_name || '',
        bio: p.bio || '',
        age: p.age || 25,
        gender: p.gender || '',
        location: p.location || '',
        intent: p.relationship_intent || '',
        values: p.values_json?.core_values || '',
        interests: p.interests_json?.interests || '',
      };
    }
  } catch (err) {
    submitError.value = 'Load failed';
  } finally {
    loading.value = false;
  }
});
</script>
