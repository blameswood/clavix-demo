/**
 * Global Error Handler Middleware
 * Standardizes error responses across the application
 * Handles different types of errors consistently
 */
export function errorHandler() {
    return async function errorHandler(ctx, next) {
        try {
            await next();
        }
        catch (error) {
            // Log error for debugging
            console.error(`Error: ${error.message}`, error);
            // Determine appropriate status code
            let statusCode = 500;
            let errorMessage = 'Internal server error';
            // Handle specific error types
            if (error.name === 'ValidationError') {
                statusCode = 400;
                errorMessage = 'Validation error: Invalid input';
            }
            else if (error.name === 'UnauthorizedError') {
                statusCode = 401;
                errorMessage = 'Unauthorized: Authentication required';
            }
            else if (error.name === 'NotFoundError') {
                statusCode = 404;
                errorMessage = 'Not found: Resource does not exist';
            }
            else if (error.name === 'ConflictError') {
                statusCode = 409;
                errorMessage = 'Conflict: Resource already exists';
            }
            else if (error.name === 'RateLimitError') {
                statusCode = 429;
                errorMessage = 'Too many requests: Rate limit exceeded';
            }
            // Send standardized error response
            ctx.status = statusCode;
            ctx.body = {
                success: false,
                error: errorMessage,
                code: statusCode
            };
        }
    };
}
// Custom error classes for better error handling
export class ValidationError extends Error {
    name = 'ValidationError';
    constructor(message) {
        super(message);
    }
}
export class UnauthorizedError extends Error {
    name = 'UnauthorizedError';
    constructor(message) {
        super(message || 'Unauthorized: Authentication required');
    }
}
export class NotFoundError extends Error {
    name = 'NotFoundError';
    constructor(message) {
        super(message || 'Not found: Resource does not exist');
    }
}
export class ConflictError extends Error {
    name = 'ConflictError';
    constructor(message) {
        super(message || 'Conflict: Resource already exists');
    }
}
export class RateLimitError extends Error {
    name = 'RateLimitError';
    constructor(message) {
        super(message || 'Too many requests: Rate limit exceeded');
    }
}
//# sourceMappingURL=errorHandler.js.map