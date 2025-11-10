"use client"

import type React from "react"
import { useState } from "react"

interface AdminAuthenticationProps {
  onAuthenticate: () => void
}

export default function AdminAuthentication({ onAuthenticate }: AdminAuthenticationProps) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "puffadmin123"
    if (password === adminPassword) {
      onAuthenticate()
      setError("")
    } else {
      setError("Helytelen jelszó")
      setPassword("")
    }
  }

  return (
    <div className="rounded p-6 max-w-md mx-auto" style={{ backgroundColor: "#1a1a1a" }}>
      <h2 className="text-2xl font-bold mb-4">Adminisztrátor hitelesítés</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-2">Adminisztrátor jelszó</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Adja meg az adminisztrátori jelszót"
            className="w-full px-3 py-2 rounded text-sm"
            style={{ backgroundColor: "#0a0a0a", color: "#ffffff", border: "1px solid #333333" }}
          />
        </div>
        {error && (
          <p style={{ color: "#ef4444" }} className="text-sm">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="w-full px-4 py-2 rounded font-semibold"
          style={{ backgroundColor: "#7c3aed", color: "#ffffff" }}
        >
          Hitelesítés
        </button>
      </form>
    </div>
  )
}
