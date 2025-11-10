"use client"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import AdminPanel from "@/components/admin-panel"
import StockDisplay from "@/components/stock-display"
import OrderForm from "@/components/order-form"
import OrdersList from "@/components/orders-list"
import OrderSummary from "@/components/order-summary"
import UserOrderSummary from "@/components/user-order-summary"
import AdminAuthentication from "@/components/admin-authentication"
import LoginScreen from "@/components/login-screen"
import StockUpload from "@/components/stock-upload"
import PaymentTracking from "@/components/payment-tracking"

export interface PuffType {
  id: string
  flavors: string[]
  quantity: number
  price: number
}

export interface OrderItem {
  flavor_combination: string
  quantity: number
}

export interface Order {
  id: string
  user_name: string
  order_items: OrderItem[]
  created_at: string
  paid: boolean
}

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminAuthenticated, setAdminAuthenticated] = useState(false)
  const [stock, setStock] = useState<PuffType[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [lastActivityTime, setLastActivityTime] = useState<number>(Date.now())
  const [adminTab, setAdminTab] = useState("upload")
  const supabase = createClient()

  useEffect(() => {
    const inactivityTimeout = setInterval(() => {
      const timeSinceLastActivity = Date.now() - lastActivityTime
      if (isLoggedIn && timeSinceLastActivity > 5 * 60 * 1000) {
        setIsLoggedIn(false)
        setIsAdmin(false)
        setAdminAuthenticated(false)
      }
    }, 30000) // Check every 30 seconds

    return () => clearInterval(inactivityTimeout)
  }, [isLoggedIn, lastActivityTime])

  useEffect(() => {
    const handleActivity = () => setLastActivityTime(Date.now())
    window.addEventListener("mousedown", handleActivity)
    window.addEventListener("keydown", handleActivity)
    return () => {
      window.removeEventListener("mousedown", handleActivity)
      window.removeEventListener("keydown", handleActivity)
    }
  }, [])

  useEffect(() => {
    if (isLoggedIn) {
      fetchData()
      subscribeToChanges()
    }
  }, [isLoggedIn])

  async function fetchData() {
    try {
      setLoading(true)

      // Fetch stock from Supabase
      const { data: stockData, error: stockError } = await supabase
        .from("stock")
        .select("*")
        .order("created_at", { ascending: true })

      if (stockError) throw stockError

      const transformedStock: PuffType[] = (stockData || []).map((item: any) => ({
        id: item.id,
        flavors: item.flavor_name ? item.flavor_name.split(" & ") : [],
        quantity: item.quantity,
        price: item.price || 0,
      }))

      setStock(transformedStock)

      // Fetch orders from Supabase
      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: true })

      if (ordersError) throw ordersError

      // Transform orders data
      const transformedOrders: Order[] = (ordersData || []).map((order: any) => ({
        id: order.id,
        user_name: order.user_name,
        created_at: order.created_at,
        paid: order.paid || false,
        order_items: (order.order_items || []).map((item: any) => ({
          flavor_combination: item.flavor_name,
          quantity: item.quantity,
        })),
      }))

      setOrders(transformedOrders)
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  function subscribeToChanges() {
    const stockChannel = supabase
      .channel("stock-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "stock" }, () => {
        console.log("[v0] Stock changed, fetching updated data")
        fetchData()
      })
      .subscribe()

    const ordersChannel = supabase
      .channel("orders-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        console.log("[v0] Orders changed, fetching updated data")
        fetchData()
      })
      .subscribe()

    const orderItemsChannel = supabase
      .channel("order-items-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "order_items" }, () => {
        console.log("[v0] Order items changed, fetching updated data")
        fetchData()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(stockChannel)
      supabase.removeChannel(ordersChannel)
      supabase.removeChannel(orderItemsChannel)
    }
  }

  const handleAdminToggle = () => {
    setIsAdmin(!isAdmin)
    setAdminAuthenticated(false)
  }

  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#0a0a0a" }}>
        <div style={{ color: "#999999" }}>Betöltés...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen" style={{ backgroundColor: "#0a0a0a", color: "#ffffff" }}>
      {/* Header */}
      <header className="border-b p-6" style={{ borderColor: "#1a1a1a" }}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Puffos Rendelések</h1>
          <div className="flex gap-4">
            <button
              onClick={handleAdminToggle}
              className="px-4 py-2 rounded text-sm"
              style={{ backgroundColor: "#1a1a1a", color: "#ffffff", border: "1px solid #333333" }}
            >
              {isAdmin ? "Váltás felhasználó nézetre" : "Adminisztrátor mód"}
            </button>
            <button
              onClick={() => setIsLoggedIn(false)}
              className="px-4 py-2 rounded text-sm"
              style={{ backgroundColor: "#ef4444", color: "#ffffff" }}
            >
              Kijelentkezés
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {isAdmin ? (
          adminAuthenticated ? (
            <div className="space-y-6">
              <div className="flex gap-2 border-b" style={{ borderColor: "#1a1a1a" }}>
                <button
                  onClick={() => setAdminTab("upload")}
                  className={`px-4 py-2 ${adminTab === "upload" ? "border-b-2 text-[#7c3aed]" : "text-[#999999]"}`}
                  style={{
                    borderColor: adminTab === "upload" ? "#7c3aed" : "transparent",
                  }}
                >
                  Készlet feltöltése
                </button>
                <button
                  onClick={() => setAdminTab("manage")}
                  className={`px-4 py-2 ${adminTab === "manage" ? "border-b-2 text-[#7c3aed]" : "text-[#999999]"}`}
                  style={{
                    borderColor: adminTab === "manage" ? "#7c3aed" : "transparent",
                  }}
                >
                  Készlet kezelése
                </button>
                <button
                  onClick={() => setAdminTab("payments")}
                  className={`px-4 py-2 ${adminTab === "payments" ? "border-b-2 text-[#7c3aed]" : "text-[#999999]"}`}
                  style={{
                    borderColor: adminTab === "payments" ? "#7c3aed" : "transparent",
                  }}
                >
                  Fizetések követése
                </button>
              </div>

              {adminTab === "upload" && <StockUpload onUploadSuccess={fetchData} />}
              {adminTab === "manage" && <AdminPanel onStockUpdate={fetchData} stock={stock} />}
              {adminTab === "payments" && (
                <PaymentTracking orders={orders} stock={stock} onPaymentUpdated={fetchData} />
              )}
            </div>
          ) : (
            <AdminAuthentication onAuthenticate={() => setAdminAuthenticated(true)} />
          )
        ) : (
          <div className="space-y-8">
            {stock.length > 0 && (
              <>
                <section>
                  <h2 className="text-2xl font-bold mb-4">Elérhető készlet</h2>
                  <StockDisplay stock={stock} />
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">Rendelés leadása</h2>
                  <OrderForm stock={stock} onOrderCreated={fetchData} />
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">Felhasználók szerint</h2>
                  <UserOrderSummary orders={orders} stock={stock} />
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">Összes rendelés</h2>
                  <OrdersList orders={orders} stock={stock} onOrderUpdated={fetchData} />
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">Összegzés</h2>
                  <OrderSummary orders={orders} stock={stock} />
                </section>
              </>
            )}

            {stock.length === 0 && (
              <div className="rounded p-6" style={{ backgroundColor: "#1a1a1a" }}>
                <p className="text-center" style={{ color: "#999999" }}>
                  Még nincs készlet. Kérjük, az adminisztrátortól töltse fel az adatokat.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
