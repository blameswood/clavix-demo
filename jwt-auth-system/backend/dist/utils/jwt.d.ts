import type { TokenPayload, RefreshToken } from '../types';
/**
 * Generate Access Token
 * @param userId - User ID from database
 * @returns JWT token string
 */
export declare function generateAccessToken(userId: string): string;
/**
 * Generate Refresh Token
 * @param userId - User ID from database
 * @param rememberMe - Whether "remember me" was checked (extends token to 30 days)
 * @returns JWT token string
 */
export declare function generateRefreshToken(userId: string, rememberMe?: boolean): RefreshToken;
/**
 * Verify JWT Token
 * @param token - JWT token string
 * @returns Decoded token payload or null if invalid
 */
export declare function verifyToken(token: string): TokenPayload | null;
/**
 * Extract JWT ID (jti) from token
 * @param token - JWT token string
 * @returns JWT ID string
 */
export declare function extractJti(token: string): string | null;
//# sourceMappingURL=jwt.d.ts.map