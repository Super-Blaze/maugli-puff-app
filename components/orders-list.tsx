"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Order, PuffType } from "@/app/page"

interface OrdersListProps {
  orders: Order[]
  stock: PuffType[]
  onOrderUpdated: () => void
}

export default function OrdersList({ orders, stock, onOrderUpdated }: OrdersListProps) {
  const [expandedOrders, setExpandedOrders] = useState<string[]>([])
  const supabase = createClient()

  const toggleExpanded = (orderId: string) => {
    setExpandedOrders((prev) => (prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]))
  }

  const handleDeleteOrder = async (orderId: string, order: Order) => {
    if (!confirm("Biztosan törli ezt a rendelést?")) return

    try {
      for (const item of order.order_items) {
        const stockItem = stock.find((s) => s.flavors.join(" & ") === item.flavor_combination)
        if (stockItem) {
          await supabase
            .from("stock")
            .update({ quantity: stockItem.quantity + item.quantity })
            .eq("flavor_name", item.flavor_combination)
        }
      }

      // Delete order items first (due to foreign key constraints)
      await supabase.from("order_items").delete().eq("order_id", orderId)

      // Delete the order
      await supabase.from("orders").delete().eq("id", orderId)

      onOrderUpdated()
    } catch (error) {
      console.error("Error deleting order:", error)
    }
  }

  const handleUpdateQuantity = async (
    orderId: string,
    flavorName: string,
    newQuantity: number,
    oldQuantity: number,
  ) => {
    try {
      const quantityDifference = oldQuantity - newQuantity

      const stockItem = stock.find((s) => s.flavors.join(" & ") === flavorName)
      if (stockItem) {
        await supabase
          .from("stock")
          .update({ quantity: stockItem.quantity + quantityDifference })
          .eq("flavor_name", flavorName)
      }

      if (newQuantity <= 0) {
        await supabase.from("order_items").delete().match({ order_id: orderId, flavor_name: flavorName })
      } else {
        await supabase
          .from("order_items")
          .update({ quantity: newQuantity })
          .match({ order_id: orderId, flavor_name: flavorName })
      }

      onOrderUpdated()
    } catch (error) {
      console.error("Error updating order item:", error)
    }
  }

  if (orders.length === 0) {
    return (
      <div className="rounded p-6 text-center" style={{ backgroundColor: "#1a1a1a" }}>
        <p style={{ color: "#999999" }}>Még nincs rendelés</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div key={order.id} className="rounded p-4" style={{ backgroundColor: "#1a1a1a", border: "1px solid #333333" }}>
          <button
            onClick={() => toggleExpanded(order.id)}
            className="w-full text-left flex justify-between items-center"
          >
            <div>
              <p className="font-semibold" style={{ color: "#ffffff" }}>
                {order.user_name}
              </p>
              <p className="text-sm" style={{ color: "#999999" }}>
                {order.order_items.reduce((sum, item) => sum + item.quantity, 0)} tétel
              </p>
            </div>
            <span style={{ color: "#7c3aed" }}>{expandedOrders.includes(order.id) ? "▼" : "▶"}</span>
          </button>

          {expandedOrders.includes(order.id) && (
            <div className="mt-4 pt-4 space-y-3" style={{ borderTop: "1px solid #333333" }}>
              {order.order_items.map((item) => (
                <div
                  key={item.flavor_combination}
                  className="flex justify-between items-center p-2 rounded text-sm"
                  style={{ backgroundColor: "#0a0a0a" }}
                >
                  <span>{item.flavor_combination}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={item.quantity}
                      onChange={(e) =>
                        handleUpdateQuantity(
                          order.id,
                          item.flavor_combination,
                          Number.parseInt(e.target.value),
                          item.quantity,
                        )
                      }
                      className="w-16 text-center px-2 py-1 rounded text-sm"
                      style={{ backgroundColor: "#1a1a1a", color: "#ffffff", border: "1px solid #333333" }}
                    />
                  </div>
                </div>
              ))}
              <button
                onClick={() => handleDeleteOrder(order.id, order)}
                className="w-full px-3 py-2 rounded text-sm font-semibold"
                style={{ backgroundColor: "#ef4444", color: "#ffffff", marginTop: "12px" }}
              >
                Rendelés törlése
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
