import type { PuffType } from "@/app/page"

interface StockDisplayProps {
  stock: PuffType[]
}

export default function StockDisplay({ stock }: StockDisplayProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {stock.map((type) => (
        <div key={type.id} className="rounded p-4" style={{ backgroundColor: "#1a1a1a", border: "1px solid #333333" }}>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <p className="font-semibold" style={{ color: "#ffffff" }}>
                {Array.isArray(type.flavors) && type.flavors.length > 0 ? type.flavors.join(" & ") : "Puff Type"}
              </p>
              <p className="text-sm mt-1" style={{ color: "#999999" }}>
                {type.quantity > 0 ? `${type.quantity} pieces available` : "Out of stock"}
              </p>
            </div>
            <div className="text-2xl font-bold ml-4" style={{ color: "#7c3aed" }}>
              {type.quantity}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
