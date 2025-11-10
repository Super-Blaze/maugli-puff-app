"use client"

import type React from "react"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { PuffType } from "@/app/page"

interface StockUploadProps {
  onUploadSuccess: () => void
}

export default function StockUpload({ onUploadSuccess }: StockUploadProps) {
  const [textInput, setTextInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [price, setPrice] = useState<string>("")
  const supabase = createClient()

  const parseStockText = (text: string): PuffType[] => {
    const lines = text.split("\n").filter((l) => l.trim())
    const types: PuffType[] = []
    let typeId = 1

    lines.forEach((line) => {
      if (line.match(/^\d+[KkMmBbDd]\s*-\s*\d+/)) return

      const match = line.match(/^(.+?)\s*-\s*(\d+)(?:db|pieces?)?$/i)
      if (match) {
        const flavorString = match[1].trim()
        const quantity = Number.parseInt(match[2], 10)

        const flavors = flavorString
          .split("&")
          .map((f) => f.trim())
          .filter((f) => f)

        if (flavors.length > 0) {
          types.push({
            id: `type-${typeId}`,
            flavors,
            quantity,
            price: Number.parseFloat(price) || 0,
          })
          typeId++
        }
      }
    })

    return types
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      if (!price || Number.parseFloat(price) <= 0) {
        setError("Kérjük, adjon meg érvényes árat")
        setLoading(false)
        return
      }

      const parsedTypes = parseStockText(textInput)

      if (parsedTypes.length === 0) {
        setError("Nem található érvényes termék. Kérjük, ellenőrizze a formátumot.")
        setLoading(false)
        return
      }

      await supabase.from("order_items").delete().not("id", "is", null)
      await supabase.from("orders").delete().not("id", "is", null)
      await supabase.from("stock").delete().not("id", "is", null)

      const stockToInsert = parsedTypes.map((type) => ({
        flavor_name: type.flavors.join(" & "),
        quantity: type.quantity,
        price: type.price,
      }))

      const { error: insertError } = await supabase.from("stock").insert(stockToInsert)

      if (insertError) throw insertError

      setTextInput("")
      setPrice("")
      setTimeout(onUploadSuccess, 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "A feltöltés sikertelen")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded p-6" style={{ backgroundColor: "#1a1a1a" }}>
      <h3 className="text-lg font-semibold mb-4">Készlet feltöltése</h3>
      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label className="block text-sm mb-2">Ár (Ft)</label>
          <input
            type="number"
            min="0"
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Adja meg az árat Ft-ban"
            className="w-full px-3 py-2 rounded text-sm"
            style={{ backgroundColor: "#0a0a0a", color: "#ffffff", border: "1px solid #333333" }}
          />
        </div>
        <div>
          <label className="block text-sm mb-2">Készlet adatainak beillesztése</label>
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={
              "60K - 3íz\nBlueberry sour & raspberry & strawberry - 10db\nPeach ice & dragon fruit ice & mix fruit - 10db\n..."
            }
            className="w-full min-h-40 font-mono text-sm p-3 rounded"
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
          disabled={loading}
          className="px-4 py-2 rounded font-semibold"
          style={{ backgroundColor: "#7c3aed", color: "#ffffff", opacity: loading ? 0.5 : 1 }}
        >
          {loading ? "Feltöltés..." : "Készlet feltöltése"}
        </button>
      </form>
    </div>
  )
}
