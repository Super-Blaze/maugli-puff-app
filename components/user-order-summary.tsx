import type { Order, PuffType } from "@/app/page"

interface UserOrderSummaryProps {
  orders: Order[]
  stock: PuffType[]
}

export default function UserOrderSummary({ orders, stock }: UserOrderSummaryProps) {
  // Group orders by user name
  const userOrders = new Map<string, Order[]>()

  orders.forEach((order) => {
    if (!userOrders.has(order.user_name)) {
      userOrders.set(order.user_name, [])
    }
    userOrders.get(order.user_name)!.push(order)
  })

  if (userOrders.size === 0) {
    return (
      <div className="rounded p-6 text-center" style={{ backgroundColor: "#1a1a1a" }}>
        <p style={{ color: "#999999" }}>Még nincs rendelés</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {Array.from(userOrders.entries()).map(([userName, userOrderList]) => {
        const totalItems = userOrderList.reduce((sum, order) => {
          return sum + order.order_items.reduce((itemSum, item) => itemSum + item.quantity, 0)
        }, 0)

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
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold" style={{ color: "#7c3aed" }}>
                {userName}
              </h3>
              <div
                className="px-3 py-1 rounded font-semibold flex flex-col items-end"
                style={{
                  backgroundColor: userOrderList[0]?.paid ? "#22c55e" : "#ef4444",
                  color: "#ffffff",
                }}
              >
                <div>{totalUserPrice} Ft</div>
                <div className="text-xs mt-1" style={{ color: "#ffffff" }}>
                  {userOrderList[0]?.paid ? "Fizetett" : "Még nem fizetett"}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              {userOrderList.map((order) => (
                <div key={order.id} className="pl-4 border-l-2" style={{ borderColor: "#7c3aed" }}>
                  {order.order_items.map((item) => {
                    const itemPrice = stock.find((s) => s.flavors.join(" & ") === item.flavor_combination)?.price || 0
                    return (
                      <div key={item.flavor_combination} className="flex justify-between text-sm py-1">
                        <span>{item.flavor_combination}</span>
                        <span style={{ color: "#999999" }}>
                          {item.quantity} db ({itemPrice * item.quantity} Ft)
                        </span>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 flex justify-between font-semibold" style={{ borderTop: "1px solid #333333" }}>
              <span>Összes tétel:</span>
              <span style={{ color: "#7c3aed" }}>{totalItems}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
