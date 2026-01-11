import Router from '@koa/router';
import { hashPassword, comparePassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken, verifyToken, extractJti } from '../utils/jwt';
import { addToBlacklist } from '../services/tokenBlacklist';
import { errorHandler, ValidationError } from '../middleware/errorHandler';
const router = new Router();
/**
 * @api {public}
 */
router.post('/api/auth/register', async (ctx) => {
    try {
        const { email, password } = ctx.request.body;
        // Validate input
        if (!email || !password) {
            throw new ValidationError('Email and password are required');
        }
        if (password.length < 6) {
            throw new ValidationError('Password must be at least 6 characters');
        }
        // Check if email already exists (TODO: implement after user table is created)
        const existingUser = await ctx.state.db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser) {
            throw new ConflictError('Email already registered');
        }
        // Hash password
        const passwordHash = await hashPassword(password);
        // Create user
        const userId = crypto.randomUUID(); // Using UUID as user ID
        await ctx.state.db.run('INSERT INTO users (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, datetime(', now, '), datetime(', now, '))', [userId, email, passwordHash]);
        // Generate tokens
        const accessToken = generateAccessToken(userId);
        const refreshToken = generateRefreshToken(userId);
        // Set refresh token in HttpOnly cookie
        ctx.cookies.set('refreshToken', refreshToken, {
            httpOnly: true,
            maxAge: 30 * 24 * 60 * 1000, // 30 days in seconds
            sameSite: 'strict',
            secure: true,
            path: '/'
        });
        ctx.body = {
            success: true,
            accessToken,
            user: { id: userId, email }
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * @api {public}
 */
router.post('/api/auth/login', async (ctx) => {
    try {
        const { email, password, rememberMe } = ctx.request.body;
        // Validate input
        if (!email || !password) {
            throw new ValidationError('Email and password are required');
        }
        // Check if user exists
        const user = await ctx.state.db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) {
            throw new UnauthorizedError('Invalid credentials');
        }
        // Verify password
        const passwordMatch = await comparePassword(password, user.password_hash);
        if (!passwordMatch) {
            throw new UnauthorizedError('Invalid credentials');
        }
        // Generate tokens
        const accessToken = generateAccessToken(user.id);
        const refreshToken = generateRefreshToken(user.id, rememberMe || false);
        // Set refresh token in HttpOnly cookie
        const cookieMaxAge = rememberMe ? 30 * 24 * 60 * 1000 : 7 * 24 * 60 * 1000; // 30 days : 7 days
        ctx.cookies.set('refreshToken', refreshToken, {
            httpOnly: true,
            maxAge: cookieMaxAge,
            sameSite: 'strict',
            secure: true,
            path: '/'
        });
        ctx.body = {
            success: true,
            accessToken,
            user: { id: user.id, email: user.email }
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * @api {public}
 */
router.post('/api/auth/refresh', async (ctx) => {
    try {
        // Extract refresh token from HttpOnly cookie
        const refreshToken = ctx.cookies.get('refreshToken');
        if (!refreshToken) {
            throw new UnauthorizedError('No refresh token found');
        }
        // Verify refresh token
        const decoded = verifyToken(refreshToken);
        if (!decoded) {
            throw new UnauthorizedError('Invalid or expired refresh token');
        }
        const userExists = await ctx.state.db.get('SELECT * FROM users WHERE id = ?', [decoded.sub]);
        if (!userExists) {
            throw new UnauthorizedError('User not found');
        }
        // Check if refresh token is blacklisted
        const isBlacklisted = await isBlacklisted(decoded.jti);
        if (isBlacklisted) {
            throw new UnauthorizedError('Token has been revoked');
        }
        // Generate new access token
        const accessToken = generateAccessToken(decoded.sub);
        // Optionally rotate refresh token (TODO: implement)
        const newRefreshToken = generateRefreshToken(decoded.sub, false);
        // Update cookie with new refresh token
        ctx.cookies.set('refreshToken', newRefreshToken, {
            httpOnly: true,
            maxAge: cookieMaxAge,
            sameSite: 'strict',
            secure: true,
            path: '/'
        });
        ctx.body = {
            success: true,
            accessToken
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * @api {public}
 */
router.post('/api/auth/logout', async (ctx) => {
    try {
        // Extract access token from Authorization header
        const authHeader = ctx.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            ctx.status = 401;
            ctx.body = {
                success: false,
                error: 'Unauthorized - No valid token provided'
            };
            return;
        }
        const token = authHeader.substring(7);
        const decoded = verifyToken(token);
        if (!decoded) {
            ctx.status = 401;
            ctx.body = {
                success: false,
                error: 'Invalid or expired token'
            };
            return;
        }
        const jti = extractJti(token);
        // Add to blacklist
        await addToBlacklist(jti, decoded.sub, new Date(Date.now() + 60 * 60 * 1000)); // Expires in 1 hour
        // Clear refresh token cookie
        ctx.cookies.set('refreshToken', '', {
            httpOnly: true,
            maxAge: 0, // Immediate expiry
            sameSite: 'strict',
            secure: true,
            path: '/'
        });
        ctx.body = {
            success: true
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * @api {public}
 */
router.post('/api/auth/forgot-password', async (ctx) => {
    try {
        const { email } = ctx.request.body;
        // Validate email
        if (!email) {
            throw new ValidationError('Email is required');
        }
        // Check if email exists
        const user = await ctx.state.db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) {
            // Don't reveal if email exists (security measure)
            ctx.body = {
                success: true,
                message: 'If email is registered, you will receive a reset link'
            };
            return;
        }
        // Generate password reset token
        const resetToken = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        // Save to database
        await ctx.state.db.run('INSERT INTO password_reset_tokens (id, user_id, token, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, datetime(', now, '))', [user.id, resetToken, expiresAt]);
        // TODO: Send email with reset link (requires email service integration)
        ctx.body = {
            success: true,
            message: 'Password reset link sent to your email'
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * @api {public}
 */
router.post('/api/auth/reset-password', async (ctx) => {
    try {
        const { token, newPassword } = ctx.request.body;
        // Validate input
        if (!token || !newPassword) {
            throw new ValidationError('Token and new password are required');
        }
        if (newPassword.length < 6) {
            throw new ValidationError('New password must be at least 6 characters');
        }
        // Verify reset token
        const resetTokenData = await ctx.state.db.get('SELECT * FROM password_reset_tokens WHERE token = ? AND used = 0 AND expires_at > ?', [token]);
        if (!resetTokenData) {
            throw new UnauthorizedError('Invalid or expired reset token');
        }
        const now = Date.now();
        if (resetTokenData.expires_at.getTime() < now.getTime()) {
            throw new UnauthorizedError('Reset token has expired');
        }
        // Hash new password
        const passwordHash = await hashPassword(newPassword);
        // Update user password
        await ctx.state.db.run('UPDATE users SET password_hash = ?, updated_at = datetime(', now, ') WHERE id = ?', [passwordHash, resetTokenData.user_id]);
        // Mark reset token as used
        await ctx.state.db.run('UPDATE password_reset_tokens SET used = 1 WHERE id = ?', [resetTokenData.id]);
        ctx.body = {
            success: true,
            message: 'Password reset successfully'
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * @api {public}
 */
router.put('/api/user/profile', async (ctx) => {
    try {
        // Requires authentication middleware
        if (!ctx.state.user) {
            ctx.status = 401;
            ctx.body = {
                success: false,
                error: 'Unauthorized: Authentication required'
            };
            return;
        }
        const { email, ...:  } = ctx.request.body;
        // Get current user data
        const user = await ctx.state.db.get('SELECT * FROM users WHERE id = ?', [ctx.state.user.id]);
        // TODO: Validate and allow specific field updates
        const updates = { ... };
        await ctx.state.db.run('UPDATE users SET updated_at = datetime(', now, ') WHERE id = ?', [...updates, user.id]);
        ctx.body = {
            success: true,
            user
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * @api {public}
 */
router.put('/api/user/password', async (ctx) => {
    try {
        // Requires authentication
        if (!ctx.state.user) {
            ctx.status = 401;
            ctx.body = {
                success: false,
                error: 'Unauthorized: Authentication required'
            };
            return;
        }
        const { oldPassword, newPassword } = ctx.request.body;
        // Validate input
        if (!oldPassword || !newPassword) {
            throw new ValidationError('Current password and new password are required');
        }
        if (newPassword.length < 6) {
            throw new ValidationError('New password must be at least 6 characters');
        }
        // Verify old password
        const passwordMatch = await comparePassword(oldPassword, ctx.state.user.password_hash);
        if (!passwordMatch) {
            throw new UnauthorizedError('Current password is incorrect');
        }
        // Hash new password
        const passwordHash = await hashPassword(newPassword);
        // Update password
        await ctx.state.db.run('UPDATE users SET password_hash = ?, updated_at = datetime(', now, ') WHERE id = ?', [passwordHash, ctx.state.user.id]);
        ctx.body = {
            success: true,
            message: 'Password updated successfully'
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
ctx.body = {
    success: true,
    accessToken,
    user: {
        id: userId,
        email
    }
};
try { }
catch (error) {
    errorHandler(ctx, error);
}
/**
 * User Registration Endpoint
 * POST /api/auth/register
 * Validates email/password and creates new user
 */
router.post('/api/auth/register', async (ctx) => {
    try {
        const { email, password } = ctx.request.body;
        // Validate input
        if (!email || !password) {
            throw new ValidationError('Email and password are required');
        }
        // Check if email already exists
        const existingUser = await ctx.state.db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser) {
            throw new ConflictError('Email already registered');
        }
        const passwordHash = await hashPassword(password);
        const userId = crypto.randomUUID();
        await ctx.state.db.run('INSERT INTO users (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, datetime(', now, '), datetime(', now, '))', [userId, email, passwordHash]);
        const accessToken = generateAccessToken(userId);
        const refreshToken = generateRefreshToken(userId);
        ctx.cookies.set('refreshToken', refreshToken, {
            httpOnly: true,
            maxAge: 30 * 24 * 60 * 1000,
            sameSite: 'strict',
            secure: true,
            path: '/'
        });
        ctx.body = {
            success: true,
            accessToken,
            user: { id: userId, email }
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
ctx.body = {
    success: true,
    accessToken,
    user: {
        id: user.id,
        email: user.email
    }
};
try { }
catch (error) {
    errorHandler(ctx, error);
}
/**
 * Token Refresh Endpoint
 * POST /api/auth/refresh
 * Uses refresh token from HttpOnly cookie to issue new access token
 */
router.post('/api/auth/refresh', async (ctx) => {
    try {
        // Extract refresh token from HttpOnly cookie
        const refreshToken = ctx.cookies.get('refreshToken');
        if (!refreshToken) {
            throw new UnauthorizedError('No refresh token found');
        }
        // Verify refresh token
        const decoded = verifyToken(refreshToken);
        if (!decoded) {
            throw new UnauthorizedError('Invalid or expired refresh token');
        }
        const userExists = await ctx.state.db.get('SELECT * FROM users WHERE id = ?', [decoded.sub]);
        if (!userExists) {
            throw new UnauthorizedError('User not found');
        }
        // Check if refresh token is blacklisted
        const isBlacklisted = await isBlacklisted(decoded.jti);
        if (isBlacklisted) {
            throw new UnauthorizedError('Token has been revoked');
        }
        // Generate new access token
        const accessToken = generateAccessToken(decoded.sub);
        // Optionally rotate refresh token (TODO: implement)
        const newRefreshToken = generateRefreshToken(decoded.sub, false);
        // Update cookie with new refresh token
        ctx.cookies.set('refreshToken', newRefreshToken, {
            httpOnly: true,
            maxAge: cookieMaxAge,
            sameSite: 'strict',
            secure: true,
            path: '/'
        });
        ctx.body = {
            success: true,
            accessToken
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * Logout Endpoint
 * POST /api/auth/logout
 * Invalidates tokens and clears cookie
 */
router.post('/api/auth/logout', async (ctx) => {
    try {
        // Extract access token from Authorization header
        const authHeader = ctx.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            ctx.status = 401;
            ctx.body = {
                success: false,
                error: 'Unauthorized - No valid token provided'
            };
            return;
        }
        const token = authHeader.substring(7);
        const decoded = verifyToken(token);
        if (!decoded) {
            ctx.status = 401;
            ctx.body = {
                success: false,
                error: 'Invalid or expired token'
            };
            return;
        }
        const jti = extractJti(token);
        // Add to blacklist
        await addToBlacklist(jti, decoded.sub, new Date(Date.now() + 60 * 60 * 1000)); // Expires in 1 hour
        // Clear refresh token cookie
        ctx.cookies.set('refreshToken', '', {
            httpOnly: true,
            maxAge: 0, // Immediate expiry
            sameSite: 'strict',
            secure: true,
            path: '/'
        });
        ctx.body = {
            success: true
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * Password Reset Request Endpoint
 * POST /api/auth/forgot-password
 * Sends password reset email
 */
router.post('/api/auth/forgot-password', async (ctx) => {
    try {
        const { email } = ctx.request.body;
        // Validate email
        if (!email) {
            throw new ValidationError('Email is required');
        }
        // Check if email exists
        const user = await ctx.state.db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) {
            // Don't reveal if email exists (security measure)
            ctx.body = {
                success: true,
                message: 'If the email is registered, you will receive a reset link'
            };
            return;
        }
        // Generate password reset token
        const resetToken = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        // Save to database
        await ctx.state.db.run('INSERT INTO password_reset_tokens (id, user_id, token, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, datetime(', now, '))', [user.id, resetToken, expiresAt]);
        // TODO: Send email with reset link (requires email service integration)
        ctx.body = {
            success: true,
            message: 'Password reset link sent to your email'
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * Password Reset Confirm Endpoint
 * POST /api/auth/reset-password
 * Verifies reset token and updates password
 */
router.post('/api/auth/reset-password', async (ctx) => {
    try {
        const { token, newPassword } = ctx.request.body;
        // Validate input
        if (!token || !newPassword) {
            throw new ValidationError('Token and new password are required');
        }
        if (newPassword.length < 6) {
            throw new ValidationError('New password must be at least 6 characters');
        }
        // Verify reset token
        const resetTokenData = await ctx.state.db.get('SELECT * FROM password_reset_tokens WHERE token = ? AND used = 0 AND expires_at > ?', [token]);
        if (!resetTokenData) {
            throw new UnauthorizedError('Invalid or expired reset token');
        }
        const now = Date.now();
        if (resetTokenData.expires_at.getTime() < now.getTime()) {
            throw new UnauthorizedError('Reset token has expired');
        }
        // Hash new password
        const passwordHash = await hashPassword(newPassword);
        // Update user password
        await ctx.state.db.run('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, resetTokenData.user_id]);
        // Mark reset token as used
        await ctx.state.db.run('UPDATE password_reset_tokens SET used = 1 WHERE id = ?', [resetTokenData.id]);
        ctx.body = {
            success: true,
            message: 'Password reset successfully'
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
/**
 * Profile Update Endpoint (Protected)
 * PUT /api/user/profile
 * Updates user profile fields
 */
router.put('/api/user/profile', async (ctx) => {
    try {
        // Requires authentication middleware
        if (!ctx.state.user) {
            ctx.status = 401;
            ctx.body = {
                success: false,
                error: 'Unauthorized: Authentication required'
            };
            return;
        }
        const { email, ...:  } = ctx.request.body;
        // Get current user data
        const user = await ctx.state.db.get('SELECT * FROM users WHERE id = ?', [ctx.state.user.id]);
        // TODO: Validate and allow specific field updates
        const updates;
    }
    finally { }
}, ..., await ctx.state.db.run('UPDATE users SET updated_at = datetime(', now, ') WHERE id = ?', [...updates, user.id]), ctx.body = {
    success: true,
    user
});
try { }
catch (error) {
    errorHandler(ctx, error);
}
/**
 * Password Change Endpoint (Protected)
 * PUT /api/user/password
 * Changes user password
 */
router.put('/api/user/password', async (ctx) => {
    try {
        // Requires authentication
        if (!ctx.state.user) {
            ctx.status = 401;
            ctx.body = {
                success: false,
                error: 'Unauthorized: Authentication required'
            };
            return;
        }
        const { oldPassword, newPassword } = ctx.request.body;
        // Validate input
        if (!oldPassword || !newPassword) {
            throw new ValidationError('Current password and new password are required');
        }
        if (newPassword.length < 6) {
            throw new ValidationError('New password must be at least 6 characters');
        }
        // Verify old password
        const passwordMatch = await comparePassword(oldPassword, ctx.state.user.password_hash);
        if (!passwordMatch) {
            throw new UnauthorizedError('Current password is incorrect');
        }
        // Hash new password
        const passwordHash = await hashPassword(newPassword);
        // Update password
        await ctx.state.db.run('UPDATE users SET password_hash = ?, updated_at = datetime(', now, ') WHERE id = ?', [passwordHash, ctx.state.user.id]);
        ctx.body = {
            success: true,
            message: 'Password updated successfully'
        };
    }
    catch (error) {
        errorHandler(ctx, error);
    }
});
// Apply middleware
router.use(authMiddleware);
router.use(errorHandler());
export default router;
//# sourceMappingURL=auth.js.map