# API Documentation

## Authentication Endpoints

### User Registration

**POST** `/api/auth/register`

Creates a new user account and returns authentication tokens.

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required, min 6 characters)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "accessToken": "string (JWT, 15 minutes expiry)",
  "user": {
    "id": "string (UUID)",
    "email": "string"
  }
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Email and password are required"
}
```

**Response (409 Conflict):**
```json
{
  "success": false,
  "error": "Email already registered"
}
```

**Cookie Set:**
- `refreshToken` (HttpOnly, SameSite=strict, Secure, Path=/, MaxAge=30 days)

---

### User Login

**POST** `/api/auth/login`

Authenticates a user and issues access and refresh tokens.

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)",
  "rememberMe": "boolean (optional, default: false)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "accessToken": "string (JWT, 15 minutes expiry)",
  "user": {
    "id": "string (UUID)",
    "email": "string"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

**Cookie Set:**
- `refreshToken` (HttpOnly, SameSite=strict, Secure, Path=/, MaxAge=7 days or 30 days based on rememberMe flag)

---

### Token Refresh

**POST** `/api/auth/refresh`

Refreshes access token using the refresh token from HttpOnly cookie.

**Cookie Required:**
- `refreshToken` (HttpOnly Cookie)

**Response (200 OK):**
```json
{
  "success": true,
  "accessToken": "string (JWT, 15 minutes expiry)"
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Invalid or expired refresh token"
}
```

**Response (401 Unauthorized - Token Blacklisted):**
```json
{
  "success": false,
  "error": "Token has been revoked"
}
```

**Cookie Updated:**
- `refreshToken` (HttpOnly, SameSite=strict, Secure, Path=/, rotated to new value)

---

### User Logout

**POST** `/api/auth/logout`

Invalidates access token (adds to blacklist) and clears refresh token cookie.

**Authorization Header Required:**
- `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "success": true
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Unauthorized - No valid token provided"
}
```

**Response (401 Unauthorized - Invalid Token):**
```json
{
  "success": false,
  "error": "Invalid or expired token"
}
```

**Cookie Cleared:**
- `refreshToken` (HttpOnly, SameSite=strict, Secure, Path=/, MaxAge=0 immediate expiry)

**Token Blacklisted:**
- Access token added to blacklist database (expires after 1 hour)

---

### Forgot Password

**POST** `/api/auth/forgot-password`

Sends password reset link to user's email address.

**Request Body:**
```json
{
  "email": "string (required)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset link sent to your email"
}
```

**Response (200 OK - Email Not Found):**
```json
{
  "success": true,
  "message": "If email is registered, you will receive a reset link"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Email is required"
}
```

**Email Sent:**
- Password reset email with reset link (TODO: requires email service integration)

---

### Reset Password

**POST** `/api/auth/reset-password`

Resets user password using token from URL query parameter.

**Request Body:**
```json
{
  "token": "string (required)",
  "newPassword": "string (required, min 6 characters)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Token and new password are required"
}
```

**Response (400 Bad Request - Password Too Short):**
```json
{
  "success": false,
  "error": "New password must be at least 6 characters"
}
```

**Response (401 Unauthorized - Invalid Token):**
```json
{
  "success": false,
  "error": "Invalid or expired reset token"
}
```

**Response (401 Unauthorized - Token Expired):**
```json
{
  "success": false,
  "error": "Reset token has expired"
}
```

**Database Updated:**
- User password hash updated
- Reset token marked as used

---

## User Management Endpoints

### Update Profile

**PUT** `/api/user/profile`

Updates user profile information.

**Authorization Header Required:**
- `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "email": "string (optional)",
  "otherFields": "object (optional)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "id": "string (UUID)",
    "email": "string",
    "updated_at": "string (ISO 8601)"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Unauthorized: Authentication required"
}
```

---

### Change Password

**PUT** `/api/user/password`

Changes user password after validating old password.

**Authorization Header Required:**
- `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "oldPassword": "string (required)",
  "newPassword": "string (required, min 6 characters)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Current password and new password are required"
}
```

**Response (400 Bad Request - Password Too Short):**
```json
{
  "success": false,
  "error": "New password must be at least 6 characters"
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Unauthorized: Authentication required"
}
```

**Response (401 Unauthorized - Wrong Password):**
```json
{
  "success": false,
  "error": "Current password is incorrect"
}
```

**Database Updated:**
- User password hash updated

---

## Error Response Format

All error responses follow this standard format:

```json
{
  "success": false,
  "error": "string",
  "code": number (HTTP status code)
}
```

**Common Error Codes:**
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication error)
- `409` - Conflict (resource already exists)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

---

## Token Management

### Access Token

- **Algorithm:** HS256
- **Expiry:** 15 minutes (900 seconds)
- **Header:** `Authorization: Bearer <token>`

### Refresh Token

- **Algorithm:** HS256
- **Expiry:** 7 days (normal) or 30 days (with "remember me")
- **Storage:** HttpOnly Cookie (SameSite=strict, Secure, Path=/)

### Token Blacklist

- **Storage:** Database table `token_blacklist`
- **Fields:** id, token (jti), user_id, expires_at, revoked_at
- **Cleanup:** Expired entries removed periodically

---

## Security Features

### Rate Limiting

- **Endpoint:** `/api/auth/login`
- **Limit:** 5 requests per minute per IP
- **Response:** HTTP 429 with `Retry-After` header

### CSRF Protection

- **Cookie Attribute:** SameSite=strict
- **Mechanism:** Token validation and blacklist

### XSS Protection

- **Header:** Content-Security-Policy
- **Policy:** `default-src 'self'`, `script-src 'self' 'unsafe-inline' 'unsafe-eval'`

### Password Security

- **Algorithm:** bcrypt
- **Rounds:** 12
- **Storage:** Hash only (plaintext never stored)

---

## Testing

### Manual Testing Steps

1. **Register User:**
   ```bash
   curl -X POST http://localhost:3001/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"test123"}'
   ```

2. **Login User:**
   ```bash
   curl -X POST http://localhost:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"test123"}' \
     -v cookies
   ```

3. **Refresh Token:**
   ```bash
   curl -X POST http://localhost:3001/api/auth/refresh \
     -H "Content-Type: application/json" \
     --cookie "refreshToken=<your_refresh_token>"
   ```

4. **Access Protected Route:**
   ```bash
   curl -X GET http://localhost:3001/api/user/profile \
     -H "Authorization: Bearer <your_access_token>"
   ```

5. **Logout:**
   ```bash
   curl -X POST http://localhost:3001/api/auth/logout \
     -H "Authorization: Bearer <your_access_token>"
   ```

### Swagger UI

- **URL:** `http://localhost:3001/api-docs`
- **Format:** Swagger UI with OpenAPI 3.0 specification
- **Access:** Requires server to be running

---

*Generated for JWT Authentication System*
