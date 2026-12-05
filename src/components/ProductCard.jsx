import { taka, priceOf, discountPct } from '../lib/utils'

export default function ProductCard({ p, onOrder }) {
  const off = discountPct(p)
  return (
    <div className="bg-white rounded-2xl border border-orange-100 overflow-hidden flex flex-col">
      <button onClick={() => onOrder(p)} className="relative aspect-[3/4] bg-brand-soft">
        {p.images?.[0] && <img src={p.images[0]} alt={p.name} loading="lazy" className="w-full h-full object-cover" />}
        {off > 0 && <span className="absolute top-2 left-2 bg-brand text-white text-xs font-bold px-2 py-0.5 rounded-full">-{off}%</span>}
      </button>
      <div className="p-2.5 flex flex-col gap-1 flex-1">
        <h3 className="text-sm font-medium leading-tight line-clamp-2">{p.name}</h3>
        <div className="flex items-baseline gap-1.5">
          <span className="font-bold text-brand-dark">{taka(priceOf(p))}</span>
          {off > 0 && <span className="text-xs text-gray-400 line-through">{taka(p.original_price)}</span>}
        </div>
        <button onClick={() => onOrder(p)} className="mt-auto bg-brand hover:bg-brand-dark text-white font-semibold rounded-xl py-2 text-sm active:scale-95 transition">
          অর্ডার করুন
        </button>
      </div>
    </div>
  )
}
