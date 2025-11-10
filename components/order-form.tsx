"use client"

import type React from "react"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { PuffType } from "@/app/page"

interface OrderFormProps {
  stock: PuffType[]
  onOrderCreated: () => void
}

export default function OrderForm({ stock, onOrderCreated }: OrderFormProps) {
  const [userName, setUserName] = useState("")
  const [selectedItems, setSelectedItems] = useState<{ flavorName: string; quantity: number }[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null)
  const supabase = createClient()

  const addItem = (flavorName: string) => {
    const existing = selectedItems.find((i) => i.flavorName === flavorName)
    if (existing) {
      setSelectedItems(selectedItems.map((i) => (i.flavorName === flavorName ? { ...i, quantity: i.quantity + 1 } : i)))
    } else {
      setSelectedItems([...selectedItems, { flavorName, quantity: 1 }])
    }
    setAddedFeedback(flavorName)
    setTimeout(() => setAddedFeedback(null), 2000)
  }

  const updateQuantity = (flavorName: string, quantity: number) => {
    if (quantity <= 0) {
      setSelectedItems(selectedItems.filter((i) => i.flavorName !== flavorName))
    } else {
      const maxQuantity = stock.find((s) => s.flavors.join(" & ") === flavorName)?.quantity || 0
      if (quantity <= maxQuantity) {
        setSelectedItems(selectedItems.map((i) => (i.flavorName === flavorName ? { ...i, quantity } : i)))
      }
    }
  }

  const calculateTotalPrice = (): number => {
    return selectedItems.reduce((total, item) => {
      const stockItem = stock.find((s) => s.flavors.join(" & ") === item.flavorName)
      return total + (stockItem?.price || 0) * item.quantity
    }, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!userName.trim()) {
      setError("Kérjük, adja meg a nevét")
      return
    }

    if (selectedItems.length === 0) {
      setError("Kérjük, válasszon ki legalább egy terméket")
      return
    }

    setLoading(true)

    try {
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_name: userName,
        })
        .select()

      if (orderError) throw orderError

      const orderId = orderData[0].id

      const orderItems = selectedItems.map((item) => ({
        order_id: orderId,
        flavor_name: item.flavorName,
        quantity: item.quantity,
      }))

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems)
      if (itemsError) throw itemsError

      const stockUpdatePromises = selectedItems.map((item) => {
        const currentStock = stock.find((s) => s.flavors.join(" & ") === item.flavorName)
        if (currentStock) {
          return supabase
            .from("stock")
            .update({ quantity: currentStock.quantity - item.quantity })
            .eq("flavor_name", item.flavorName)
        }
        return Promise.resolve()
      })

      await Promise.all(stockUpdatePromises)

      setUserName("")
      setSelectedItems([])
      setTimeout(onOrderCreated, 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "A rendelés létrehozása sikertelen")
    } finally {
      setLoading(false)
    }
  }

  const totalPrice = calculateTotalPrice()

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded p-6" style={{ backgroundColor: "#1a1a1a" }}>
        <h3 className="text-lg font-semibold mb-4">Az Ön neve</h3>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Adja meg a nevét"
          className="w-full px-3 py-2 rounded text-sm"
          style={{ backgroundColor: "#0a0a0a", color: "#ffffff", border: "1px solid #333333" }}
        />
      </div>

      <div className="rounded p-6" style={{ backgroundColor: "#1a1a1a" }}>
        <h3 className="text-lg font-semibold mb-4">Termékek kiválasztása</h3>
        {stock.map((type) => {
          const flavorName = type.flavors.join(" & ")
          const batchPrice = type.price

          return (
            <div key={type.id} className="mb-6 pb-6" style={{ borderBottom: "1px solid #333333" }}>
              <div className="w-fit rounded p-3 mb-4 flex items-center gap-2" style={{ backgroundColor: "#7c3aed" }}>
                <span className="font-semibold">Ár:</span>
                <span className="text-lg font-bold">{batchPrice} Ft</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[flavorName].map((flavor) => (
                  <div
                    key={flavor}
                    className="rounded p-4"
                    style={{ backgroundColor: "#0a0a0a", border: "1px solid #333333" }}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold">{flavor}</p>
                        <p className="text-sm" style={{ color: "#999999" }}>
                          {type.quantity} elérhető
                        </p>
                      </div>
                    </div>
                    {type.quantity > 0 ? (
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => addItem(flavorName)}
                          className="w-full px-3 py-2 rounded text-sm font-semibold"
                          style={{ backgroundColor: "#1a1a1a", color: "#ffffff", border: "1px solid #333333" }}
                        >
                          Hozzáadás a rendeléshez
                        </button>
                        {addedFeedback === flavorName && ( <div className=" w-fit absolute top-0 left-0 right-0 rounded px-2 py-1 text-xs font-semibold text-center animate-bounce" style={{ backgroundColor: "green", color: "#ffffff" }} > ✓ Hozzáadva! </div> )}
                      </div>
                    ) : (
                      <p className="text-sm" style={{ color: "#ef4444" }}>
                        Elfogyott
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {selectedItems.length > 0 && (
        <div className="rounded p-6" style={{ backgroundColor: "#1a1a1a" }}>
          <h3 className="text-lg font-semibold mb-4">Rendelés összegzése</h3>
          <div className="space-y-3 mb-4">
            {selectedItems.map((item) => {
              const itemPrice = stock.find((s) => s.flavors.join(" & ") === item.flavorName)?.price || 0
              return (
                <div
                  key={item.flavorName}
                  className="flex justify-between items-center p-3 rounded"
                  style={{ backgroundColor: "#0a0a0a" }}
                >
                  <div>
                    <p>{item.flavorName}</p>
                    <p style={{ color: "#999999" }} className="text-xs">
                      {itemPrice} Ft × {item.quantity} = {itemPrice * item.quantity} Ft
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max={stock.find((s) => s.flavors.join(" & ") === item.flavorName)?.quantity || 1}
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.flavorName, Number.parseInt(e.target.value))}
                      className="w-16 text-center px-2 py-1 rounded text-sm"
                      style={{ backgroundColor: "#1a1a1a", color: "#ffffff", border: "1px solid #333333" }}
                    />
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.flavorName, 0)}
                      className="px-2 py-1 rounded text-sm font-semibold"
                      style={{ backgroundColor: "#ef4444", color: "#ffffff" }}
                    >
                      Eltávolítás
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <div
            className="flex justify-between items-center p-3 rounded font-semibold text-lg"
            style={{ backgroundColor: "#7c3aed", color: "#ffffff" }}
          >
            <span>Teljes ár:</span>
            <span>{totalPrice} Ft</span>
          </div>
          <p className="text-sm mt-3" style={{ color: "#999999" }}>
            Összes tétel: {selectedItems.reduce((sum, i) => sum + i.quantity, 0)}
          </p>
        </div>
      )}

      {error && <p style={{ color: "#ef4444" }}>{error}</p>}

      <button
        type="submit"
        disabled={loading || selectedItems.length === 0}
        className="w-full px-4 py-2 rounded font-semibold"
        style={{
          backgroundColor: "#7c3aed",
          color: "#ffffff",
          opacity: loading || selectedItems.length === 0 ? 0.5 : 1,
        }}
      >
        {loading ? "Rendelés létrehozása..." : "Rendelés leadása"}
      </button>
    </form>
  )
}
