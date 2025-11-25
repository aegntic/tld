import { NextResponse } from "next/server"
import { hashPassword } from "@/lib/auth"
import type { NextRequest } from "next/server"
import type { D1Database } from "@cloudflare/workers-types"

export const runtime = "edge"

export async function POST(req: NextRequest) {
  try {
    const { email, password } = (await req.json()) as { email: string; password: string }

    if (!email || !password || password.length < 8) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }

    const db = (globalThis as unknown as { env: { DB: D1Database } }).env.DB
    if (!db) return NextResponse.json({ error: "DB unavailable" }, { status: 500 })

    const id = crypto.randomUUID()
    const hashedPassword = await hashPassword(password)

    await db
      .prepare("INSERT INTO users (id, email, hashed_password) VALUES (?, ?, ?)")
      .bind(id, email, hashedPassword)
      .run()

    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 })
    }
    console.error(error)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
