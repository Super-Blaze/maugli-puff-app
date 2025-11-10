"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Order, PuffType } from "@/app/page"

interface PaymentTrackingProps {
  orders: Order[]
  stock: PuffType[]
  onPaymentUpdated: () => void
}

export default function PaymentTracking({ orders, stock, onPaymentUpdated }: PaymentTrackingProps) {
  const [updating, setUpdating] = useState<string | null>(null)
  const supabase = createClient()

  const handleTogglePaid = async (orderId: string, currentPaid: boolean) => {
    setUpdating(orderId)
    try {
      const { error } = await supabase.from("orders").update({ paid: !currentPaid }).eq("id", orderId)

      if (error) throw error
      onPaymentUpdated()
    } catch (error) {
      console.error("Error updating payment status:", error)
      alert("Hiba a fizetési státusz frissítése közben")
    } finally {
      setUpdating(null)
    }
  }

  const groupedByUser = new Map<string, Order[]>()
  orders.forEach((order) => {
    if (!groupedByUser.has(order.user_name)) {
      groupedByUser.set(order.user_name, [])
    }
    groupedByUser.get(order.user_name)!.push(order)
  })

  if (orders.length === 0) {
    return (
      <div className="rounded p-6 text-center" style={{ backgroundColor: "#1a1a1a" }}>
        <p style={{ color: "#999999" }}>Még nincs rendelés</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {Array.from(groupedByUser.entries()).map(([userName, userOrderList]) => {
        const totalUserPrice = userOrderList.reduce((sum, order) => {
          return (
            sum +
            order.order_items.reduce((itemSum, item) => {
              const itemPrice = stock.find((s) => s.flavors.join(" & ") === item.flavor_combination)?.price || 0
              return itemSum + itemPrice * item.quantity
            }, 0)
          )
        }, 0)

        return (
          <div key={userName} className="rounded p-6" style={{ backgroundColor: "#1a1a1a" }}>
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold" style={{ color: "#7c3aed" }}>
                  {userName}
                </h3>
                <p className="text-sm" style={{ color: "#999999" }}>
                  {userOrderList.length} rendelés
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold mb-2" style={{ color: "#7c3aed" }}>
                  {totalUserPrice} Ft
                </div>
                {userOrderList.map((order) => (
                  <button
                    key={order.id}
                    onClick={() => handleTogglePaid(order.id, order.paid || false)}
                    disabled={updating === order.id}
                    className="block w-full mb-2 px-3 py-2 rounded text-sm font-semibold transition-colors"
                    style={{
                      backgroundColor: order.paid ? "#22c55e" : "#ef4444",
                      color: "#ffffff",
                      opacity: updating === order.id ? 0.5 : 1,
                      cursor: updating === order.id ? "not-allowed" : "pointer",
                    }}
                  >
                    {order.paid ? "✓ Fizetett" : "Nem fizetett"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
