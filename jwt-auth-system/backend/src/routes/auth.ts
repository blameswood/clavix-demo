import { Router, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import { v4 as uuidv4 } from 'uuid'
import { db } from '../database.js'

const router = Router()

/**
 * 注册路由
 * POST /auth/register
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    // 验证输入
    if (!email || !password) {
      res.status(400).json({
        error: 'Email and password are required'
      })
      return
    }

    if (password.length < 6) {
      res.status(400).json({
        error: 'Password must be at least 6 characters'
      })
      return
    }

    // 检查邮箱是否已存在
    const existingUser = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email)

    if (existingUser) {
      res.status(409).json({
        error: 'Email already registered'
      })
      return
    }

    // 加密密码
    const passwordHash = await bcrypt.hash(password, 10)

    // 创建用户
    const userId = uuidv4()
    db.prepare(
      'INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)'
    ).run(userId, email, passwordHash)

    // 生成 token
    const accessToken = jwt.sign(
      { userId, email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '1h' }
    )

    res.json({
      success: true,
      accessToken,
      user: { id: userId, email }
    })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({
      error: 'Internal server error'
    })
  }
})

/**
 * 登录路由
 * POST /auth/login
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    // 验证输入
    if (!email || !password) {
      res.status(400).json({
        error: 'Email and password are required'
      })
      return
    }

    // 查找用户
    const user = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email) as any

    if (!user) {
      res.status(401).json({
        error: 'Invalid credentials'
      })
      return
    }

    // 验证密码
    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordMatch) {
      res.status(401).json({
        error: 'Invalid credentials'
      })
      return
    }

    // 生成 token
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '1h' }
    )

    res.json({
      success: true,
      accessToken,
      user: { id: user.id, email: user.email }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({
      error: 'Internal server error'
    })
  }
})

/**
 * 登出路由
 * POST /auth/logout
 */
router.post('/logout', (req: Request, res: Response) => {
  // 前端处理 token 清除，后端这里只返回成功
  res.json({
    success: true,
    message: 'Logout successful'
  })
})

/**
 * 刷新 token 路由
 * POST /auth/refresh
 */
router.post('/refresh', (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]

    if (!token) {
      res.status(401).json({
        error: 'No token provided'
      })
      return
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your-secret-key'
    ) as any

    // 生成新的 token
    const newAccessToken = jwt.sign(
      { userId: decoded.userId, email: decoded.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '1h' }
    )

    res.json({
      success: true,
      accessToken: newAccessToken
    })
  } catch (error) {
    console.error('Refresh token error:', error)
    res.status(401).json({
      error: 'Invalid or expired token'
    })
  }
})

export default router
