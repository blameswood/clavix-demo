import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { db } from '../database.js'

// 扩展 Express Request 类型以包含用户信息
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string
        email: string
      }
    }
  }
}

/**
 * JWT 认证中间件
 * 验证请求头中的 Bearer Token
 */
export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

  if (!token) {
    res.status(401).json({ error: 'Access token required' })
    return
  }

  try {
    // 检查 token 是否在黑名单中
    const blacklisted = db
      .prepare('SELECT * FROM token_blacklist WHERE token = ?')
      .get(token)

    if (blacklisted) {
      res.status(401).json({ error: 'Token has been revoked' })
      return
    }

    // 验证 token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string
      email: string
    }

    // 将用户信息附加到请求对象
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
    }

    next()
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ error: 'Token expired' })
      return
    }
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ error: 'Invalid token' })
      return
    }
    res.status(500).json({ error: 'Internal server error' })
  }
}

/**
 * 可选的 JWT 认证中间件
 * 如果提供了 token 则验证,否则继续执行
 */
export const optionalAuth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    next()
    return
  }

  try {
    const blacklisted = db
      .prepare('SELECT * FROM token_blacklist WHERE token = ?')
      .get(token)

    if (!blacklisted) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
        userId: string
        email: string
      }

      req.user = {
        userId: decoded.userId,
        email: decoded.email,
      }
    }
  } catch (error) {
    // 忽略错误,继续执行
  }

  next()
}
