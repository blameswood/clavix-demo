import Koa from 'koa'
import { initializeDatabase, db } from './database'

/**
 * Database Middleware
 * Initializes database and attaches it to Koa context
 */
export async function databaseMiddleware(ctx: Koa.Context, next: Koa.Next): Promise<void> {
  // Initialize database if not already done
  if (!ctx.state.db) {
    initializeDatabase()
    ctx.state.db = db
  }

  await next()
}

export default databaseMiddleware
