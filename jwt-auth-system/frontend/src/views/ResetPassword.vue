<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const router = useRouter()

const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const error = ref('')
const success = ref(false)

const handleResetPassword = async () => {
  error.value = ''

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match'
    return
  }

  if (password.value.length < 6) {
    error.value = 'New password must be at least 6 characters'
    return
  }

  loading.value = true

  try {
    const response = await axios.post('http://localhost:3001/api/auth/reset-password', {
      token: route.query.token as string,
      newPassword: password.value
    })

    if (response.data.success) {
      success.value = true
      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } else {
      error.value = response.data.error || 'Failed to reset password'
    }
  } catch (err: any) {
    error.value = 'Failed to reset password. Please check your reset link.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="reset-password-container">
    <h2 v-if="success" class="success-title">Password Reset Successful!</h2>
    <p v-if="success" class="success-message">You can now login with your new password.</p>
    <router-link v-if="success" to="/login" class="login-link">Go to Login</router-link>

    <div v-if="!success">
      <h2>Reset Your Password</h2>

      <form @submit.prevent="handleResetPassword" class="reset-password-form">
        <div v-if="error" class="error-message">{{ error }}</div>

        <div class="form-group">
          <label for="password">New Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            placeholder="Enter your new password (min 6 characters)"
          />
        </div>

        <div class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            required
            placeholder="Confirm your new password"
          />
        </div>

        <button type="submit" :disabled="loading" class="submit-button">
          {{ loading ? 'Resetting...' : 'Reset Password' }}
        </button>
      </form>

      <p class="back-link">
        <router-link to="/login">Back to Login</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.reset-password-container {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
}

.success-title {
  color: #2e7d32;
  text-align: center;
  margin-bottom: 20px;
}

.success-message {
  color: #4caf50;
  text-align: center;
  padding: 15px;
  background-color: #e8f5e9;
  border-radius: 4px;
  margin-bottom: 20px;
}

.reset-password-form {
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

.error-message {
  color: #f44336;
  padding: 10px;
  background-color: #ffebee;
  border-radius: 4px;
  margin-bottom: 10px;
}

.login-link {
  text-align: center;
  margin-top: 20px;
}
</style>
