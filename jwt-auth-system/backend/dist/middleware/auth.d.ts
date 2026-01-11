import { Request, Response, NextFunction } from 'express';
declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                email: string;
            };
        }
    }
}
/**
 * JWT 认证中间件
 * 验证请求头中的 Bearer Token
 */
export declare const authenticateToken: (req: Request, res: Response, next: NextFunction) => void;
/**
 * 可选的 JWT 认证中间件
 * 如果提供了 token 则验证,否则继续执行
 */
export declare const optionalAuth: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map