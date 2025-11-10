import type { Order, PuffType } from "@/app/page"

interface OrderSummaryProps {
  orders: Order[]
  stock: PuffType[]
}

export default function OrderSummary({ orders, stock }: OrderSummaryProps) {
  const combinationTotals = new Map<string, number>()
  let totalPuffs = 0
  let totalPrice = 0

  orders.forEach((order) => {
    order.order_items.forEach((item) => {
      combinationTotals.set(
        item.flavor_combination,
        (combinationTotals.get(item.flavor_combination) || 0) + item.quantity,
      )
      totalPuffs += item.quantity

      const itemPrice = stock.find((s) => s.flavors.join(" & ") === item.flavor_combination)?.price || 0
      totalPrice += itemPrice * item.quantity
    })
  })

  return (
    <div className="rounded p-6" style={{ backgroundColor: "#1a1a1a" }}>
      <h3 className="text-lg font-semibold mb-4">Teljes összegzés</h3>
      {combinationTotals.size > 0 ? (
        <div className="space-y-3">
          <div className="space-y-2 mb-4">
            {Array.from(combinationTotals.entries()).map(([combination, quantity]) => {
              const itemPrice = stock.find((s) => s.flavors.join(" & ") === combination)?.price || 0
              return (
                <div
                  key={combination}
                  className="flex justify-between p-2 rounded"
                  style={{ backgroundColor: "#0a0a0a" }}
                >
                  <span>{combination}</span>
                  <div className="flex gap-4">
                    <span className="font-semibold" style={{ color: "#7c3aed" }}>
                      {quantity} db
                    </span>
                    <span style={{ color: "#999999" }}>({itemPrice * quantity} Ft)</span>
                  </div>
                </div>
              )
            })}
          </div>
          <div
            className="flex justify-between items-center text-lg font-bold pt-4 px-3 py-2 rounded"
            style={{ backgroundColor: "#7c3aed", color: "#ffffff", borderTop: "1px solid #333333" }}
          >
            <span>Összesen:</span>
            <div className="flex gap-4">
              <span>{totalPuffs} db</span>
              <span>{totalPrice} Ft</span>
            </div>
          </div>
        </div>
      ) : (
        <p style={{ color: "#999999" }}>Még nincs rendelés</p>
      )}
    </div>
  )
}
