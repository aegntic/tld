import { NextResponse, NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import type { Session } from "next-auth"

interface AuthenticatedRequest extends NextRequest {
  auth: Session | null
}

export default auth((req: AuthenticatedRequest) => {
  const url = req.url
  const pathname = new URL(url).pathname
  const isDashboard = pathname.startsWith("/dashboard") || pathname.startsWith("/sales")

  if (isDashboard) {
    if (req.auth?.user) {
      return NextResponse.next()
    }
    return NextResponse.redirect(new URL("/login", req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/dashboard/:path*", "/sales/:path*"],
}
