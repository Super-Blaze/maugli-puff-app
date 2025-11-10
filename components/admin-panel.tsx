"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import StockUpload from "./stock-upload"
import type { PuffType } from "@/app/page"

interface AdminPanelProps {
  onStockUpdate: () => void
  stock: PuffType[]
}

export default function AdminPanel({ onStockUpdate, stock }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "manage">("upload")
  const supabase = createClient()

  const handleClearAll = async () => {
    if (!confirm("Biztosan törli az összes készletet és rendelést? Ez nem vonható vissza.")) {
      return
    }

    try {
      // Delete in correct order to respect foreign key constraints
      await supabase.from("order_items").delete().not("id", "is", null)
      await supabase.from("orders").delete().not("id", "is", null)
      await supabase.from("stock").delete().not("id", "is", null)
      onStockUpdate()
      alert("Összes adat sikeresen törölve!")
    } catch (error) {
      console.error("Error clearing data:", error)
      alert("Hiba az adat törlése közben")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b" style={{ borderColor: "#1a1a1a" }}>
        <button
          onClick={() => setActiveTab("upload")}
          className={`px-4 py-2 ${activeTab === "upload" ? "border-b-2 text-[#7c3aed]" : "text-[#999999]"}`}
          style={{
            borderColor: activeTab === "upload" ? "#7c3aed" : "transparent",
          }}
        >
          Készlet feltöltése
        </button>
        <button
          onClick={() => setActiveTab("manage")}
          className={`px-4 py-2 ${activeTab === "manage" ? "border-b-2 text-[#7c3aed]" : "text-[#999999]"}`}
          style={{
            borderColor: activeTab === "manage" ? "#7c3aed" : "transparent",
          }}
        >
          Készlet kezelése
        </button>
      </div>

      {activeTab === "upload" && <StockUpload onUploadSuccess={onStockUpdate} />}

      {activeTab === "manage" && (
        <div className="space-y-4">
          <div className="rounded p-6" style={{ backgroundColor: "#1a1a1a" }}>
            <h3 className="text-lg font-semibold mb-4">Jelenlegi készlet</h3>
            {stock.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: "1px solid #333333" }}>
                      <th className="text-left py-2 px-4">Ízek</th>
                      <th className="text-left py-2 px-4">Mennyiség</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stock.map((item) => (
                      <tr key={item.id} style={{ borderBottom: "1px solid #1a1a1a" }}>
                        <td className="py-2 px-4">{item.flavors.join(" & ")}</td>
                        <td className="py-2 px-4">{item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: "#999999" }}>Még nincs feltöltött készlet</p>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleClearAll}
              className="px-4 py-2 rounded font-semibold"
              style={{ backgroundColor: "#ef4444", color: "#ffffff" }}
            >
              Összes készlet és rendelés törlése
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
