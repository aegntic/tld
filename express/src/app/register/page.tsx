"use client"

import { signIn } from "next-auth/react"
import { useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"

export default function Register() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      if (res.ok) {
        // Auto sign in after register
        await signIn("credentials", { email, password, redirect: false })
        window.location.href = "/dashboard"
      } else {
        const data = await res.json()
        setError(data.error || "Registration failed")
      }
    } catch (err) {
      setError("Registration failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#1a1a1a]/90 border border-white/10 rounded-3xl p-12 max-w-md w-full backdrop-blur-xl shadow-2xl"
      >
        <h1 className="font-mono text-4xl font-bold mb-8 text-center tracking-tight text-white shadow-[0_4px_8px_rgba(0,0,0,0.5)]">
          Sign Up
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-mono uppercase tracking-wider text-gray-400 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-black/50 border border-white/20 rounded-xl text-white font-mono focus:border-[#00F0FF] focus:outline-none transition-all shadow-inner"
              required
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-mono uppercase tracking-wider text-gray-400 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-black/50 border border-white/20 rounded-xl text-white font-mono focus:border-[#00F0FF] focus:outline-none transition-all shadow-inner"
              required
              minLength={8}
              disabled={loading}
            />
          </div>
          {error && (
            <p className="text-red-400 text-sm font-mono p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 bg-gradient-to-r from-[#00F0FF] to-[#0099CC] text-black font-bold rounded-xl font-mono uppercase tracking-wider text-sm hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] transition-all shadow-lg hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
        <p className="mt-8 text-center text-xs text-gray-500 font-mono">
          Already have an account?{" "}
          <Link href="/login" className="text-[#00F0FF] hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
