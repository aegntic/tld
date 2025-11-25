import type { Metadata } from "next"
import { Inter, Space_Grotesk } from "next/font/google"
import "../styles/globals.css"
import Providers from "@/lib/providers"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
})

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "TLD.EXPRESS | Domain Discovery Engine",
  description: "Transform domains into empires with AI-powered analysis, branding, and investment intelligence.",
  keywords: ["domain flipping", "domain analysis", "AI valuation", "brand assets", "ROI calculator"],
  authors: [{ name: "TLD.EXPRESS", url: "https://tld.express" }],
  creator: "TLD.EXPRESS",
  publisher: "TLD.EXPRESS",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}
        style={{
          background: "var(--bg-primary)",
          color: "var(--text-primary)",
        }}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
