export interface User {
}
export interface RefreshToken {
}
export interface TokenBlacklist {
}
export interface PasswordResetToken {
}
export interface TokenPayload extends User {
    iat: number;
    exp: number;
    jti: string;
}
//# sourceMappingURL=index.d.ts.map