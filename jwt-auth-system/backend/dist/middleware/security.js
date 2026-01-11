import helmet from 'koa-helmet';
/**
 * Configure Helmet Security Headers
 * Sets security headers for production deployment
 */
export function securityHeaders() {
    return helmet({
        contentSecurityPolicy: {
            directives: {
                "default-src": "'self'",
                "script-src": "'self' 'unsafe-inline' 'unsafe-eval'",
                "style-src": "'self' 'unsafe-inline'"
            },
            xContentTypeOptions: 'nosniff',
            xFrameOptions: 'DENY',
            hsts: {
                maxAge: 31536000, // 1 year
                includeSubDomains: true,
                preload: true
            }
        }
    });
}
//# sourceMappingURL=security.js.map