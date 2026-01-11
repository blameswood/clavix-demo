<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const user = computed(() => authStore.user)
const isAuthenticated = computed(() => authStore.isAuthenticated)

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="dashboard-container">
    <header class="dashboard-header">
      <h1>Dashboard</h1>
      <div class="user-info">
        <p><strong>Welcome, {{ user?.email || 'User' }}!</strong></p>
        <p class="status">Authenticated: {{ isAuthenticated ? 'Yes' : 'No' }}</p>
      </div>
      <button @click="handleLogout" class="logout-button">Logout</button>
    </header>

    <main class="dashboard-main">
      <section class="dashboard-card">
        <h2>Authentication Status</h2>
        <div class="status-item">
          <span class="label">Status:</span>
          <span :class="['value', isAuthenticated ? 'authenticated' : 'not-authenticated']">
            {{ isAuthenticated ? 'Authenticated' : 'Not Authenticated' }}
          </span>
        </div>
      </section>

      <section class="dashboard-card">
        <h2>User Information</h2>
        <div class="info-row">
          <span class="label">Email:</span>
          <span class="value">{{ user?.email || 'N/A' }}</span>
        </div>
        <div class="info-row">
          <span class="label">User ID:</span>
          <span class="value">{{ user?.id || 'N/A' }}</span>
        </div>
      </section>

      <section class="dashboard-card">
        <h2>Quick Actions</h2>
        <div class="actions-grid">
          <router-link to="/profile" class="action-link">
            <div class="action-icon">👤</div>
            <div class="action-text">Edit Profile</div>
          </router-link>
          <router-link to="/login" class="action-link">
            <div class="action-icon">🔐</div>
            <div class="action-text">Re-login</div>
          </router-link>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e0e0e0;
}

.dashboard-header h1 {
  margin: 0;
  color: #333;
}

.user-info {
  text-align: right;
}

.user-info p {
  margin: 5px 0;
}

.status {
  font-size: 14px;
  color: #666;
}

.logout-button {
  padding: 10px 20px;
  background-color: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.logout-button:hover {
  background-color: #d32f2f;
}

.dashboard-main {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.dashboard-card {
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.dashboard-card h2 {
  margin-top: 0;
  color: #333;
  font-size: 18px;
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 10px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.label {
  font-weight: 600;
  color: #666;
}

.value {
  color: #333;
}

.value.authenticated {
  color: #2e7d32;
  font-weight: 600;
}

.value.not-authenticated {
  color: #f44336;
  font-weight: 600;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.info-row .label {
  color: #666;
}

.info-row .value {
  color: #333;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
}

.action-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
  text-decoration: none;
  transition: all 0.3s;
}

.action-link:hover {
  background-color: #e8e5e9;
  transform: translateY(-2px);
}

.action-icon {
  font-size: 24px;
}

.action-text {
  color: #333;
  font-weight: 500;
}
</style>
