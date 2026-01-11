export interface User {
    id: string;
    email: string;
    password_hash: string;
    created_at: Date;
    updated_at: Date;
}
export interface RefreshToken {
    id: string;
    user_id: string;
    token: string;
    expires_at: Date;
    device_info?: string;
    created_at: Date;
}
export interface TokenBlacklist {
    id: string;
    token: string;
    user_id: string;
    expires_at: Date;
    revoked_at: Date;
}
export interface PasswordResetToken {
    id: string;
    user_id: string;
    token: string;
    expires_at: Date;
    used: number;
    created_at: Date;
}
//# sourceMappingURL=user.d.ts.map