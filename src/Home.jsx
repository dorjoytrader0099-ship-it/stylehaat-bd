import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'
import Logo from '../components/Logo'
import ProductCard from '../components/ProductCard'
import OrderModal from '../components/OrderModal'

const CATS = [
  { key: 'boys', label: 'ছেলেদের পোশাক', icon: '👕' },
  { key: 'girls', label: 'মেয়েদের পোশাক', icon: '👗' },
  { key: 'saree', label: 'শাড়ি', icon: '🥻' },
  { key: 'flash', label: 'ফ্ল্যাশ সেল', icon: '⚡' }
]
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

export default function Home() {
  const s = useSettings()
  const [products, setProducts] = useState(null)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(null)

  useEffect(() => {
    supabase.from('products').select('*').eq('is_active', true).order('created_at', { ascending: false })
      .then(({ data }) => setProducts(data || []))
  }, [])

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    return (products || []).filter((p) => !t || p.name.toLowerCase().includes(t))
  }, [products, q])

  const sections = CATS.map((c) => ({ ...c, items: shown.filter((p) => (c.key === 'flash' ? p.is_flash_sale : p.category === c.key)) }))

  return (
    <div>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-orange-100 px-4 pt-3 pb-2 space-y-2">
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/orders" aria-label="আমার অর্ডার" className="w-10 h-10 grid place-items-center rounded-full bg-brand-soft text-xl">🧾</Link>
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="পোশাক বা শাড়ি খুঁজুন..."
          className="w-full bg-gray-100 rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand/40" />
      </header>

      <section className="px-4 pt-3">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand to-orange-400 text-white p-6 min-h-[170px] flex flex-col justify-center">
          {s.hero_banner_url && <img src={s.hero_banner_url} alt="" className="absolute inset-0 w-full h-full object-cover" />}
          <div className="relative">
            <h1 className="text-2xl font-bold leading-snug drop-shadow">{s.hero_title}</h1>
            <p className="mt-1 text-sm opacity-95 drop-shadow">{s.hero_subtitle}</p>
            <button onClick={() => go('flash')} className="mt-4 bg-white text-brand-dark font-semibold rounded-full px-5 py-2 text-sm">এখনই কিনুন</button>
          </div>
        </div>
      </section>

      <nav id="categories" className="grid grid-cols-4 gap-2 px-4 py-5">
        {CATS.map((c) => (
          <button key={c.key} onClick={() => go(c.key)} className="flex flex-col items-center gap-1.5">
            <span className="w-16 h-16 rounded-full bg-brand-soft border border-orange-200 grid place-items-center text-3xl">{c.icon}</span>
            <span className="text-xs font-medium text-center leading-tight">{c.label}</span>
          </button>
        ))}
      </nav>

      {products === null && <p className="text-center text-gray-400 py-10">লোড হচ্ছে...</p>}
      {products && products.length === 0 && <p className="text-center text-gray-500 py-10 px-6">এখনো কোনো পণ্য যোগ করা হয়নি। অ্যাডমিন প্যানেল থেকে পণ্য যোগ করুন।</p>}

      {sections.map((c) => c.items.length > 0 && (
        <section key={c.key} id={c.key} className="px-4 pb-6 scroll-mt-28">
          <h2 className="text-lg font-bold mb-3">{c.icon} {c.label}</h2>
          <div className="grid grid-cols-2 gap-3">
            {c.items.map((p) => <ProductCard key={p.id} p={p} onOrder={setSel} />)}
          </div>
        </section>
      ))}

      {sel && <OrderModal product={sel} onClose={() => setSel(null)} />}
    </div>
  )
}
