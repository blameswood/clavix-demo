/**
 * Hash a password using bcrypt
 * @param password - Plain text password to hash
 * @returns Hashed password string
 */
export declare function hashPassword(password: string): Promise<string>;
/**
 * Compare a plain text password with a bcrypt hash
 * @param password - Plain text password
 * @param hash - Hashed password to compare against
 * @returns Boolean indicating if passwords match
 */
export declare function comparePassword(password: string, hash: string): Promise<boolean>;
//# sourceMappingURL=password.d.ts.map