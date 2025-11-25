import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import type { DefaultSession } from "next-auth"
import type { D1Database } from "@cloudflare/workers-types"
import type { NextAuthConfig } from "next-auth"
import type { JWT } from "next-auth/jwt"
import type { User as NextAuthUser, Session as NextAuthSession } from "next-auth"
import type { TLDUser, D1Result } from "./types"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
    } & DefaultSession["user"]
  }
  interface User {
    id: string
  }
  interface JWT {
    id?: string
  }
}

const config: NextAuthConfig = {
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req: Request) {
        const db = (globalThis as { env?: { DB?: D1Database } }).env?.DB
        if (!db) throw new Error("DB binding missing")

        if (!credentials?.email || !credentials?.password) return null

        const { email, password } = credentials as { email: string; password: string }

        try {
          const user = await db
            .prepare("SELECT id, email, hashed_password FROM users WHERE email = ?")
            .bind(email)
            .first<{ id: string; email: string; hashed_password: string }>()

          if (!user || !user.hashed_password) return null

          const isValid = await verifyPassword(password, user.hashed_password)
          if (!isValid) return null

          return { id: user.id, email: user.email }
        } catch (error) {
          console.error("Auth error", error)
          return null
        }
      },
    }),
  ],
  session: { strategy: "jwt" as const },
  callbacks: {
    jwt: async ({ token, user }: { token: JWT; user?: NextAuthUser }) => {
      if (user) token.id = user.id
      return token
    },
    session: async ({ session, token }: { session: NextAuthSession; token: JWT }) => {
      if (token) (session.user as { id: string }).id = token.id as string
      return session
    },
  },
  pages: { signIn: "/login" },
}

export const { handlers, auth, signIn, signOut } = NextAuth(config)

export async function hashPassword(password: string) {
  const encoder = new TextEncoder()
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"])
  const hash = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    256,
  )
  const hashHex = Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
  const saltHex = Array.from(salt)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
  return `${hashHex}:${saltHex}`
}

export async function verifyPassword(password: string, hash: string) {
  const [hashHex, saltHex] = hash.split(":")
  const salt = Uint8Array.from(saltHex!.match(/.{2}/g)?.map((h) => parseInt(h, 16)) || [])
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"])
  const newHash = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    256,
  )
  const newHashHex = Array.from(new Uint8Array(newHash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
  return newHashHex === hashHex
}
