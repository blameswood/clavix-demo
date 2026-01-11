import bcrypt from 'bcrypt';
/**
 * Hash a password using bcrypt
 * @param password - Plain text password to hash
 * @returns Hashed password string
 */
export async function hashPassword(password) {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
}
/**
 * Compare a plain text password with a bcrypt hash
 * @param password - Plain text password
 * @param hash - Hashed password to compare against
 * @returns Boolean indicating if passwords match
 */
export async function comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
}
//# sourceMappingURL=password.js.map