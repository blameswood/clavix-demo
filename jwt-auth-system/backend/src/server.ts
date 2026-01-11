import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { config } from 'dotenv'
import { initializeDatabase } from './database.js'
import authRoutes from './routes/auth.js'

// Load environment variables
config()

// Initialize database
initializeDatabase()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware setup
app.use(helmet())
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Auth routes
app.use('/auth', authRoutes)

// Start server
app.listen(PORT, () => {
  console.log(`🚀 JWT Auth Server running on http://localhost:${PORT}`)
  console.log(`📋 Health check: http://localhost:${PORT}/health`)
  console.log(`🔐 Auth API: http://localhost:${PORT}/auth`)
})

export default app
