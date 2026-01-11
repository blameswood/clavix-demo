<script setup lang="ts">
import { ref } from 'vue'

const email = ref('')
const loading = ref(false)
const message = ref('')
const error = ref('')

const handleForgotPassword = async () => {
  loading.value = true
  error.value = ''

  if (!email.value) {
    error.value = 'Please enter your email address'
    return
  }

  loading.value = true

  try {
    const response = await fetch('http://localhost:3001/api/auth/forgot-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: email.value })
    })

    const data = await response.json()

    if (data.success) {
      message.value = data.message
      email.value = ''
    } else {
      error.value = data.error
    }
  } catch (err: any) {
    error.value = 'Failed to send reset email. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="forgot-password-container">
    <h2>Forgot Password</h2>

    <form @submit.prevent="handleForgotPassword" class="forgot-password-form">
      <div v-if="error" class="error-message">{{ error }}</div>
      <div v-if="message" class="success-message">{{ message }}</div>

      <div class="form-group">
        <label for="email">Email Address</label>
        <input
          id="email"
          v-model="email"
          type="email"
          required
          placeholder="Enter your registered email"
        />
      </div>

      <button type="submit" :disabled="loading" class="submit-button">
        {{ loading ? 'Sending...' : 'Send Reset Link' }}
      </button>
    </form>

    <p class="back-link">
      <router-link to="/login">Back to Login</router-link>
    </p>
  </div>
</template>

<style scoped>
.forgot-password-container {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
}

.forgot-password-form {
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

.success-message {
  color: #2e7d32;
  padding: 10px;
  background-color: #d4edda;
  border-radius: 4px;
  margin-bottom: 10px;
}

.back-link {
  text-align: center;
  margin-top: 20px;
}
</style>
