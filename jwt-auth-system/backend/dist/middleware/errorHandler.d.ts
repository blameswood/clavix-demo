/**
 * Global Error Handler Middleware
 * Standardizes error responses across the application
 * Handles different types of errors consistently
 */
export declare function errorHandler(): Koa.Middleware;
export declare class ValidationError extends Error {
    name: string;
    constructor(message: string);
}
export declare class UnauthorizedError extends Error {
    name: string;
    constructor(message?: string);
}
export declare class NotFoundError extends Error {
    name: string;
    constructor(message?: string);
}
export declare class ConflictError extends Error {
    name: string;
    constructor(message?: string);
}
export declare class RateLimitError extends Error {
    name: string;
    constructor(message?: string);
}
//# sourceMappingURL=errorHandler.d.ts.map