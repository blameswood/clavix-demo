/**
 * Token Blacklist Service
 * Manages revoked tokens for logout and invalid tokens
 */
export declare function addToBlacklist(jti: string, userId: string, expiresAt: Date): Promise<void>;
/**
 * Check if a token is blacklisted
 * @param jti - JWT ID from token
 * @returns Boolean indicating if token is in blacklist
 */
export declare function isBlacklisted(jti: string): Promise<boolean>;
/**
 * Clean up expired blacklisted tokens
 * Called periodically to remove old entries
 */
export declare function cleanupExpiredTokens(): Promise<void>;
//# sourceMappingURL=tokenBlacklist.d.ts.map