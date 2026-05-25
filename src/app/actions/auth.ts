"use server"

import { connectDB } from "@/lib/db"
import User from "@/lib/models/User"
import { signToken, setSession, clearSession, getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function login(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  await connectDB()

  const user = await User.findOne({ email: email.toLowerCase() })

  if (!user) {
    throw new Error("Invalid email or password")
  }

  const isValid = await user.comparePassword(password)

  if (!isValid) {
    throw new Error("Invalid email or password")
  }

  const token = signToken(user._id.toString(), user.email)
  await setSession(token)

  revalidatePath("/", "layout")
  redirect("/dashboard")
}

export async function signup(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const name = formData.get("name") as string

  await connectDB()

  // Check if user already exists
  const existingUser = await User.findOne({ email: email.toLowerCase() })
  if (existingUser) {
    throw new Error("A user with this email already exists")
  }

  // Create new user (password is hashed by the pre-save hook)
  const user = await User.create({
    email: email.toLowerCase(),
    name,
    password,
    role: "staff",
  })

  const token = signToken(user._id.toString(), user.email)
  await setSession(token)

  revalidatePath("/", "layout")
  redirect("/dashboard")
}

export async function logout() {
  await clearSession()
  redirect("/login")
}

export async function getUser() {
  const session = await getSession()
  if (!session) return null

  await connectDB()
  const user = await User.findById(session.id).select("-password").lean()
  if (!user) return null

  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
  }
}
