import { createMiddleware } from 'hono/factory'
import { SignJWT, jwtVerify } from 'jose'
import { HTTPException } from 'hono/http-exception'

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'change-me-in-production-at-least-32-chars!!'
)

export interface JWTPayload {
  sub:   string   // user uuid
  name:  string
  email: string
  role:  string
  iat:   number
  exp:   number
}

export async function signToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(secret)
}

export async function verifyToken(token: string): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, secret)
  return payload as unknown as JWTPayload
}

// Hono middleware — attaches verified payload to context
export const requireAuth = createMiddleware<{
  Variables: { user: JWTPayload }
}>(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw new HTTPException(401, { message: 'Missing or invalid Authorization header' })
  }

  try {
    const token = authHeader.slice(7)
    const payload = await verifyToken(token)
    c.set('user', payload)
    await next()
  } catch {
    throw new HTTPException(401, { message: 'Invalid or expired token' })
  }
})

// Optional: require a specific role
export function requireRole(...roles: string[]) {
  return createMiddleware<{ Variables: { user: JWTPayload } }>(async (c, next) => {
    const user = c.get('user')
    if (!roles.includes(user.role)) {
      throw new HTTPException(403, { message: 'Insufficient permissions' })
    }
    await next()
  })
}
