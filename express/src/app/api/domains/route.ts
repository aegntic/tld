import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import type { Domain } from "@/lib/types"
import type { D1Database } from "@cloudflare/workers-types"

export const runtime = "edge"

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = (globalThis as { env?: { DB?: D1Database } }).env?.DB
    if (!db) {
      return NextResponse.json({ error: "DB unavailable" }, { status: 500 })
    }

    const { results } = await db
      .prepare("SELECT * FROM domains WHERE user_id = ? ORDER BY created_at DESC")
      .bind(session.user.id)
      .all()

    return NextResponse.json(results)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { domain, flipscore, analysis_data, checkAvailability } = await req.json()

    if (checkAvailability) {
      // Mock GoDaddy/Namecheap availability check and WHOIS
      const isAvailable = Math.random() > 0.4 // 60% chance available
      const whois = isAvailable
        ? null
        : {
            registrar: ["GoDaddy", "Namecheap", "Google Domains"][Math.floor(Math.random() * 3)],
            expires: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            status: "active",
            created: new Date(Date.now() - Math.random() * 365 * 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          }

      return NextResponse.json({ available: isAvailable, whois })
    }

    // Save domain analysis
    const db = (globalThis as { env?: { DB?: D1Database } }).env?.DB
    if (!db) {
      return NextResponse.json({ error: "DB unavailable" }, { status: 500 })
    }

    const id = crypto.randomUUID()
    await db
      .prepare(
        `
      INSERT INTO domains (id, user_id, domain_name, flipscore, analysis_data)
      VALUES (?, ?, ?, ?, ?)
    `,
      )
      .bind(id, session.user.id, domain, flipscore, analysis_data || null)
      .run()

    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
