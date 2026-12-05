import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { taka } from '../lib/utils'

const LABEL = { pending: 'অপেক্ষমাণ', confirmed: 'কনফার্মড', shipped: 'শিপড', delivered: 'ডেলিভার্ড', cancelled: 'বাতিল' }
const COLOR = { pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800', shipped: 'bg-purple-100 text-purple-800', delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800' }
const fmt = (d) => new Date(d).toLocaleString('bn-BD', { dateStyle: 'medium', timeStyle: 'short' })

export default function Orders() {
  const [params] = useSearchParams()
  const [phone, setPhone] = useState(params.get('phone') || localStorage.getItem('sh_phone') || '')
  const [orders, setOrders] = useState(null)
  const [busy, setBusy] = useState(false)

  async function search(e) {
    e?.preventDefault(); if (!phone) return
    setBusy(true)
    const { data } = await supabase.rpc('track_orders', { p_phone: phone })
    setOrders(data || []); setBusy(false)
    localStorage.setItem('sh_phone', phone)
  }
  useEffect(() => { if (params.get('phone')) search() }, [])

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2"><Link to="/" className="text-2xl px-1">←</Link><h1 className="text-xl font-bold">আমার অর্ডার</h1></div>
      <form onSubmit={search} className="flex gap-2">
        <input inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="অর্ডারের মোবাইল নম্বর"
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-brand" />
        <button disabled={busy} className="bg-brand text-white font-semibold rounded-xl px-5">{busy ? '...' : 'খুঁজুন'}</button>
      </form>

      {orders && orders.length === 0 && <p className="text-center text-gray-500 py-8">এই নম্বরে কোনো অর্ডার পাওয়া যায়নি।</p>}

      {orders?.map((o) => (
        <article key={o.order_code} className="border border-orange-100 rounded-2xl p-4 space-y-3">
          <div className="flex justify-between items-center">
            <b>#{o.order_code}</b>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${COLOR[o.status]}`}>{LABEL[o.status]}</span>
          </div>
          {o.items.map((i, k) => (
            <div key={k} className="flex gap-3 items-center">
              <div className="w-14 h-14 rounded-lg bg-brand-soft overflow-hidden shrink-0">{i.image_url && <img src={i.image_url} alt="" className="w-full h-full object-cover" />}</div>
              <div className="flex-1 text-sm"><p className="font-medium">{i.product_name}</p><p className="text-gray-500">{[i.size, i.color].filter(Boolean).join(' • ')} × {i.quantity}</p></div>
              <b className="text-sm">{taka(i.unit_price * i.quantity)}</b>
            </div>
          ))}
          <div className="text-sm bg-gray-50 rounded-xl p-3 space-y-1">
            <div className="flex justify-between"><span>ডেলিভারি</span><span>{taka(o.delivery_charge)}</span></div>
            <div className="flex justify-between font-bold"><span>মোট</span><span className="text-brand-dark">{taka(o.total)}</span></div>
            <p className="text-gray-500 pt-1">{o.address}</p>
          </div>
          <ol className="border-l-2 border-orange-200 ml-1.5 space-y-2.5 pl-4">
            {o.timeline.map((t, k) => (
              <li key={k} className="relative text-sm">
                <span className="absolute -left-[22px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand" />
                <span className="font-medium">{LABEL[t.status]}</span> <span className="text-gray-400 text-xs block">{fmt(t.at)}</span>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </div>
  )
}
