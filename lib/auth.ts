import jwt from 'jsonwebtoken'
const SECRET = process.env.JWT_SECRET || 'super-secret-key'

export function verifyToken(authHeader: string | null) {
  if (!authHeader) return null
  const [type, token] = authHeader.split(' ')
  if (type !== 'Bearer' || !token) return null

  try {
    const payload = jwt.verify(token, SECRET)
    return payload
  } catch {
    return null
  }
}
