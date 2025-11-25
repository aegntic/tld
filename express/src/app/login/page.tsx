"use client"

import { signIn } from "next-auth/react"
import { useState } from "react"
import { motion } from "framer-motion"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await signIn("credentials", { email, password, redirect: false })
    if (res?.error) {
      setError("Invalid credentials")
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#1a1a1a] border border-white/10 rounded-3xl p-12 max-w-md w-full backdrop-blur-xl"
      >
        <h1 className="font-mono text-4xl font-bold mb-8 text-center tracking-tight text-white">Sign In</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-mono uppercase tracking-wider text-gray-400 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-black/50 border border-white/20 rounded-xl text-white font-mono focus:border-[#00F0FF] focus:outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-mono uppercase tracking-wider text-gray-400 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-black/50 border border-white/20 rounded-xl text-white font-mono focus:border-[#00F0FF] focus:outline-none transition-all"
              required
            />
          </div>
          {error && <p className="text-red-400 text-sm font-mono">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 px-6 bg-gradient-to-r from-[#00F0FF] to-[#0099CC] text-black font-bold rounded-xl font-mono uppercase tracking-wider hover:from-[#00F0FF]/90 transition-all shadow-lg hover:shadow-[#00F0FF]/25"
          >
            Sign In
          </button>
        </form>
        <p className="mt-8 text-center text-xs text-gray-500 font-mono">
          No account? Use /api/register POST with email/password
        </p>
      </motion.div>
    </div>
  )
}
