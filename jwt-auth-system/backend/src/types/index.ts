// Import types
export interface User from './types/user'
export interface RefreshToken from './types/user'
export interface TokenBlacklist from './types/user'
export interface PasswordResetToken from './types/user'
export interface TokenPayload extends User {
  iat: number
  exp: number
  jti: string
}
