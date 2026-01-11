import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from '../api/axios'

export interface User {
  id: string
  email: string
}

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(localStorage.getItem('accessToken'))
  const user = ref<User | null>(
    localStorage.getItem('user')
      ? JSON.parse(localStorage.getItem('user')!)
      : null
  )

  const isAuthenticated = computed(() => !!accessToken.value)

  async function login(credentials: { email: string; password: string; rememberMe?: boolean }) {
    try {
      const response = await axios.post('/auth/login', {
        email: credentials.email,
        password: credentials.password,
        rememberMe: credentials.rememberMe || false,
      })

      if (response.data.success) {
        accessToken.value = response.data.accessToken
        user.value = response.data.user
        localStorage.setItem('accessToken', response.data.accessToken)
        localStorage.setItem('user', JSON.stringify(response.data.user))
        return true
      }
      return false
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  async function register(credentials: { email: string; password: string }) {
    try {
      const response = await axios.post('/auth/register', {
        email: credentials.email,
        password: credentials.password,
      })

      if (response.data.success) {
        accessToken.value = response.data.accessToken
        user.value = response.data.user
        localStorage.setItem('accessToken', response.data.accessToken)
        localStorage.setItem('user', JSON.stringify(response.data.user))
        return true
      }
      return false
    } catch (error) {
      console.error('Registration error:', error)
      throw error
    }
  }

  async function logout() {
    try {
      await axios.post('/auth/logout')
      accessToken.value = null
      user.value = null
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return {
    accessToken,
    user,
    isAuthenticated,
    login,
    register,
    logout
  }
})
