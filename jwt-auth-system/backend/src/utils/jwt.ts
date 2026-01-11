import jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'

import type { TokenPayload, RefreshToken, User } from '../types'

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key'
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret-key'

// Token Expiry Times
const ACCESS_TOKEN_EXPIRY = 15 * 60 * 1000 // 15 minutes in milliseconds
const REFRESH_TOKEN_EXPIRY_NORMAL = 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
const REFRESH_TOKEN_EXPIRY_LONG = 30 * 24 * 60 * 60 * 1000 // 30 days in milliseconds

/**
 * Generate Access Token
 * @param userId - User ID from database
 * @returns JWT token string
 */
export function generateAccessToken(userId: string): string {
  const payload: TokenPayload = {
    iat: uuidv4(), // Issued At (jti)
    sub: userId,
    exp: Math.floor(Date.now() / 1000) + Math.floor(ACCESS_TOKEN_EXPIRY / 1000)
  }

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: `${ACCESS_TOKEN_EXPIRY}ms`,
    algorithm: 'HS256'
  })
}

/**
 * Generate Refresh Token
 * @param userId - User ID from database
 * @param rememberMe - Whether "remember me" was checked (extends token to 30 days)
 * @returns JWT token string
 */
export function generateRefreshToken(userId: string, rememberMe: boolean = false): RefreshToken {
  const expiryTime = rememberMe ? REFRESH_TOKEN_EXPIRY_LONG : REFRESH_TOKEN_EXPIRY_NORMAL

  const payload: TokenPayload = {
    iat: uuidv4(), // Issued At (jti)
    sub: userId,
    exp: Math.floor(Date.now() / 1000) + Math.floor(expiryTime / 1000)
    type: 'refresh'
  }

  return jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: `${expiryTime}ms`,
    algorithm: 'HS256'
  })
}

/**
 * Verify JWT Token
 * @param token - JWT token string
 * @returns Decoded token payload or null if invalid
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload
    return decoded
  } catch (error) {
    return null
  }
}

/**
 * Extract JWT ID (jti) from token
 * @param token - JWT token string
 * @returns JWT ID string
 */
export function extractJti(token: string): string | null {
  try {
    const decoded = jwt.decode(token) as TokenPayload
    return decoded?.jti || null
  } catch (error) {
    return null
  }
}
