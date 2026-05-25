import jwt from "jsonwebtoken"
import { cookies } from "next/headers"
import { connectDB } from "./db"
import User, { IUser } from "./models/User"

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production"
const COOKIE_NAME = "bus-admin-token"
const TOKEN_MAX_AGE = 60 * 60 * 24 * 7 // 7 days in seconds

interface JWTPayload {
  userId: string
  email: string
}

export function signToken(userId: string, email: string): string {
  return jwt.sign({ userId, email } as JWTPayload, JWT_SECRET, {
    expiresIn: TOKEN_MAX_AGE,
  })
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch {
    return null
  }
}

export async function setSession(token: string) {
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: TOKEN_MAX_AGE,
    path: "/",
  })
}

export async function clearSession() {
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  })
}

export async function getSession(): Promise<{
  id: string
  email: string
} | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value

  if (!token) return null

  const payload = verifyToken(token)
  if (!payload) return null

  return { id: payload.userId, email: payload.email }
}

export async function getAuthenticatedUser(): Promise<IUser | null> {
  const session = await getSession()
  if (!session) return null

  await connectDB()
  const user = await User.findById(session.id).select("-password")
  return user
}
