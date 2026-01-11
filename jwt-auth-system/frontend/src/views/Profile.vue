<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import axios from 'axios'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const error = ref('')

const user = computed(() => authStore.user)

const handlePasswordChange = async () => {
  error.value = ''

  if (newPassword.value !== confirmPassword.value) {
    error.value = 'New passwords do not match'
    return
  }

  if (newPassword.value.length < 6) {
    error.value = 'New password must be at least 6 characters'
    return
  }

  loading.value = true

  try {
    await axios.put('http://localhost:3001/api/user/password', {
      oldPassword: authStore.user?.password_hash || '',
      newPassword: newPassword.value
    })

    await authStore.logout()

    router.push('/login')
  } catch (err: any) {
    error.value = err.response?.data?.error || 'Failed to update password'
  } finally {
    loading.value = false
  }
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="profile-container">
    <h2>User Profile</h2>

    <div v-if="error" class="error-message">{{ error }}</div>

    <div class="user-info">
      <div class="info-row">
        <span class="label">Email:</span>
        <span class="value">{{ user?.email || 'N/A' }}</span>
      </div>

      <div class="info-row">
        <span class="label">User ID:</span>
        <span class="value">{{ user?.id || 'N/A' }}</span>
      </div>
    </div>

    <div class="change-password-section">
      <h3>Change Password</h3>

      <form @submit.prevent="handlePasswordChange" class="password-form">
        <div v-if="error" class="error-message">{{ error }}</div>

        <div class="form-group">
          <label for="newPassword">New Password</label>
          <input
            id="newPassword"
            v-model="newPassword"
            type="password"
            required
            placeholder="Enter new password (min 6 characters)"
          />
        </div>

        <div class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            required
            placeholder="Confirm new password"
          />
        </div>

        <button type="submit" :disabled="loading" class="submit-button">
          {{ loading ? 'Updating...' : 'Change Password' }}
        </button>
      </form>
    </div>

    <div class="actions-section">
      <button @click="handleLogout" class="logout-button">Logout</button>
      <router-link to="/dashboard" class="dashboard-link">Back to Dashboard</router-link>
    </div>
  </div>
</template>

<style scoped>
.profile-container {
  max-width: 600px;
  margin: 50px auto;
  padding: 20px;
}

.user-info {
  background-color: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.label {
  font-weight: 600;
}

.value {
  color: #333;
}

.change-password-section {
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.password-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-group label {
  font-weight: 500;
}

.form-group input {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

.form-group input:focus {
  outline: none;
  border-color: #4CAF50;
}

.submit-button {
  padding: 12px 24px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.submit-button:hover {
  background-color: #45a049;
}

.submit-button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.logout-button {
  padding: 12px 24px;
  background-color: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.logout-button:hover {
  background-color: #d32f2f;
}

.dashboard-link {
  text-decoration: none;
  color: #4CAF50;
  margin-left: 10px;
}

.dashboard-link:hover {
  text-decoration: underline;
}

.actions-section {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.error-message {
  color: #f44336;
  padding: 10px;
  background-color: #ffebee;
  border-radius: 4px;
  margin-bottom: 10px;
}
</style>
