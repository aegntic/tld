"use client"

import { useSession, signIn, signOut } from "next-auth/react"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import IsoCard from "@/components/IsoCard"
import { Domain } from "@/lib/types"
import { flipScoreCalculator } from "@/lib/flipscore"
import ROICalculatorComponent from "@/components/ROICalculator"

export default function Dashboard() {
  const { data: session, status } = useSession()
  const [domains, setDomains] = useState<Domain[]>([])
  const [loading, setLoading] = useState(true)
  const [isPremium, setIsPremium] = useState(false)
  const [upgrading, setUpgrading] = useState(false)

  useEffect(() => {
    if (session?.user?.id) {
      fetch("/api/domains")
        .then((res) => res.json())
        .then(setDomains)
        .finally(() => setLoading(false))
    }
  }, [session])

  const handleUpgrade = async () => {
    setUpgrading(true)
    try {
      const res = await fetch("/api/stripe", { method: "POST" })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        setIsPremium(true)
      }
    } catch (error) {
      console.error("Upgrade failed", error)
    } finally {
      setUpgrading(false)
    }
  }

  if (status === "loading")
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-white font-mono">Loading...</div>
      </div>
    )

  if (!session)
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="font-mono text-4xl font-bold mb-4">Access Denied</h1>
          <Link
            href="/login"
            className="px-6 py-3 bg-gradient-to-r from-[#00F0FF] to-[#0088CC] text-black font-mono uppercase tracking-wider rounded-xl hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all"
          >
            Sign In
          </Link>
        </div>
      </div>
    )

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Layered Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#050505] via-[#0A0A0A] to-[#050505]" />
        <div className="absolute inset-0 dot-grid" />
        <div className="absolute top-1/3 left-1/2 w-[800px] h-[800px] bg-gradient-radial from-[#151515] to-transparent opacity-40 blur-3xl" />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 flex justify-between items-center px-8 py-6 border-b border-white/5 backdrop-blur-xl">
        <Link
          href="/"
          className="font-mono font-bold text-xl tracking-widest text-white hover:text-[#00F0FF] transition-colors duration-500"
        >
          TLD.EXPRESS
        </Link>
        <div className="flex gap-8 text-xs font-mono text-gray-500 uppercase tracking-widest">
          <Link href="/" className="hover:text-white transition-all duration-500 hover-lift">
            Home
          </Link>
          <Link href="/sales" className="hover:text-white transition-all duration-500 hover-lift">
            Marketplace
          </Link>
          <button onClick={() => signOut()} className="hover:text-white transition-all duration-500 hover-lift">
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 p-8 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h1 className="font-mono text-4xl md:text-5xl font-bold tracking-tight text-white mb-2">
            Dashboard - {session.user.email}
          </h1>
          <p className="text-gray-600 font-mono text-sm uppercase tracking-widest mb-4">
            Your Saved Domains ({domains.length})
          </p>
          <div className="flex gap-4">
            {isPremium ? (
              <div className="px-6 py-3 bg-gradient-to-r from-[#00FF88]/20 to-[#00FF88]/10 border border-[#00FF88]/30 text-[#00FF88] font-mono text-sm uppercase tracking-wider rounded-xl">
                Premium Active ✓
              </div>
            ) : (
              <button
                onClick={handleUpgrade}
                disabled={upgrading}
                className="px-8 py-3 bg-gradient-to-r from-[#00F0FF] to-[#0088CC] text-black font-mono uppercase text-sm tracking-wider font-bold rounded-xl hover:shadow-[0_0_30px_rgba(0,240,255,0.3)] transition-all hover-lift disabled:opacity-50"
              >
                {upgrading ? "Upgrading..." : "Upgrade to Premium"}
              </button>
            )}
          </div>
        </motion.div>

        {loading ? (
          <div className="text-center py-20 text-gray-500 font-mono">Loading domains...</div>
        ) : domains.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-2xl font-mono font-bold text-white mb-4">No domains saved yet</h3>
            <p className="text-gray-500 font-mono mb-8">
              Analyze domains on the home page to save them to your dashboard.
            </p>
            <Link
              href="/"
              className="px-8 py-4 bg-gradient-to-r from-[#00F0FF] to-[#0088CC] text-black font-mono uppercase tracking-wider rounded-xl hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all"
            >
              Start Analyzing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {domains.map((domain) => (
              <motion.div
                key={domain.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group"
              >
                <IsoCard
                  title={domain.domain_name}
                  value={domain.flipscore ? `${domain.flipscore}/10` : "N/A"}
                  subtitle={new Date(domain.created_at).toLocaleDateString()}
                  status={domain.flipscore && domain.flipscore > 7 ? "active" : "idle"}
                >
                  <div className="mt-4 space-y-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-500 font-mono">ROI Potential</span>
                      <span className="font-bold text-[#00F0FF]">45-120%</span>
                    </div>
                    <button className="w-full py-2 bg-white/10 border border-white/20 text-white font-mono text-xs uppercase tracking-wider rounded-lg hover:bg-white/20 transition-all hover-lift">
                      View Full Analysis
                    </button>
                  </div>
                </IsoCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
