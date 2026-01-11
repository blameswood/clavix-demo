interface User {
    id: string;
    email: string;
    password_hash: string;
    created_at: string;
    updated_at: string;
}
interface RefreshToken {
    id: string;
    user_id: string;
    token: string;
    expires_at: string;
    device_info?: string;
    created_at: string;
}
interface TokenBlacklist {
    id: string;
    token: string;
    user_id: string;
    expires_at: string;
    revoked_at: string;
}
interface PasswordResetToken {
    id: string;
    user_id: string;
    token: string;
    expires_at: string;
    used: number;
    created_at: string;
}
export declare const db: {
    prepare(sql: string): {
        run(...params: any[]): {
            changes: number;
        };
        get(...params: any[]): User | RefreshToken | TokenBlacklist | PasswordResetToken | undefined;
        all(...params: any[]): RefreshToken[];
    };
    exec(): void;
};
export declare function initializeDatabase(): void;
export {};
//# sourceMappingURL=database.d.ts.map