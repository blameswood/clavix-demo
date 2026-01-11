import { Context } from 'koa'

// Error response interface
interface ErrorResponse {
  success: false
  error: string
  code?: number
}

// Success response interface
interface SuccessResponse {
  success: true
  message?: string
  data?: any
}

/**
 * Global Error Handler Middleware
 * Standardizes error responses across the application
 * Handles different types of errors consistently
 */
export function errorHandler(): Koa.Middleware {
  return async function errorHandler(ctx: Context, next: Koa.Next): Promise<void> {
    try {
      await next()
    } catch (error) {
      // Log error for debugging
      console.error(`Error: ${error.message}`, error)

      // Determine appropriate status code
      let statusCode = 500
      let errorMessage = 'Internal server error'

      // Handle specific error types
      if (error.name === 'ValidationError') {
        statusCode = 400
        errorMessage = 'Validation error: Invalid input'
      } else if (error.name === 'UnauthorizedError') {
        statusCode = 401
        errorMessage = 'Unauthorized: Authentication required'
      } else if (error.name === 'NotFoundError') {
        statusCode = 404
        errorMessage = 'Not found: Resource does not exist'
      } else if (error.name === 'ConflictError') {
        statusCode = 409
        errorMessage = 'Conflict: Resource already exists'
      } else if (error.name === 'RateLimitError') {
        statusCode = 429
        errorMessage = 'Too many requests: Rate limit exceeded'
      }

      // Send standardized error response
      ctx.status = statusCode
      ctx.body = {
        success: false,
        error: errorMessage,
        code: statusCode
      } as ErrorResponse
    }
  }
}

// Custom error classes for better error handling
export class ValidationError extends Error {
  name = 'ValidationError'
  constructor(message: string) {
    super(message)
  }
}

export class UnauthorizedError extends Error {
  name = 'UnauthorizedError'
  constructor(message?: string) {
    super(message || 'Unauthorized: Authentication required')
  }
}

export class NotFoundError extends Error {
  name = 'NotFoundError'
  constructor(message?: string) {
    super(message || 'Not found: Resource does not exist')
  }
}

export class ConflictError extends Error {
  name = 'ConflictError'
  constructor(message?: string) {
    super(message || 'Conflict: Resource already exists')
  }
}

export class RateLimitError extends Error {
  name = 'RateLimitError'
  constructor(message?: string) {
    super(message || 'Too many requests: Rate limit exceeded')
  }
}
