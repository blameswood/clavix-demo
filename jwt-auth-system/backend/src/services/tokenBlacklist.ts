import db from '../database'
import type { TokenBlacklist } from '../types/user'

/**
 * Token Blacklist Service
 * Manages revoked tokens for logout and invalid tokens
 */
export function addToBlacklist(jti: string, userId: string, expiresAt: Date): Promise<void> {
  return db.run(
    'INSERT INTO token_blacklist (token, user_id, expires_at, revoked_at) VALUES (?, ?, ?, ?)',
    [jti, userId, Math.floor(expiresAt.getTime() / 1000), Date.now()]
  )
}

/**
 * Check if a token is blacklisted
 * @param jti - JWT ID from token
 * @returns Boolean indicating if token is in blacklist
 */
export async function isBlacklisted(jti: string): Promise<boolean> {
  const result = await db.get<TokenBlacklist>(
    'SELECT * FROM token_blacklist WHERE token = ? AND revoked_at > ?',
    [jti]
  )

  return result !== undefined
}

/**
 * Clean up expired blacklisted tokens
 * Called periodically to remove old entries
 */
export async function cleanupExpiredTokens(): Promise<void> {
  const now = Date.now()
  const expiryTime = now - (24 * 60 * 60 * 1000) // 24 hours in milliseconds

  await db.run(
    'DELETE FROM token_blacklist WHERE expires_at < ?',
    [expiryTime]
  )
}
