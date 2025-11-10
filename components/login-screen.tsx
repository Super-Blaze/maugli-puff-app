"use client"

import type React from "react"

import { useState } from "react"

interface LoginScreenProps {
  onLogin: () => void
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const correctPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "puff123"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 300))

    if (password === correctPassword) {
      setPassword("")
      onLogin()
    } else {
      setError("Helytelen jelszó. Kérjük, próbálja újra.")
      setPassword("")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#0a0a0a" }}>
      <div
        className="w-full max-w-md p-8 rounded-lg"
        style={{ backgroundColor: "#1a1a1a", border: "1px solid #333333" }}
      >
        <h1 className="text-2xl font-bold text-center mb-8" style={{ color: "#ffffff" }}>
          Puffos Rendelések
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-2" style={{ color: "#ffffff" }}>
              Jelszó
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Adja meg a jelszót"
              disabled={loading}
              className="w-full px-4 py-2 rounded text-sm"
              style={{
                backgroundColor: "#0a0a0a",
                color: "#ffffff",
                border: "1px solid #333333",
                opacity: loading ? 0.5 : 1,
              }}
              autoFocus
            />
          </div>

          {error && (
            <p className="text-sm" style={{ color: "#ef4444" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 rounded font-semibold"
            style={{
              backgroundColor: "#7c3aed",
              color: "#ffffff",
              opacity: loading ? 0.5 : 1,
            }}
          >
            {loading ? "Betöltés..." : "Bejelentkezés"}
          </button>
        </form>

        <p className="text-xs mt-6 text-center" style={{ color: "#999999" }}>
          5 perc inaktivitás után automatikus kijelentkezés
        </p>
      </div>
    </div>
  )
}
