import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { taka } from '../../lib/utils'

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
const PAY = { cod: 'Cash on Delivery', bkash: 'bKash', nagad: 'Nagad' }

export default function AdminOrders({ session }) {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('all')
  const [msg, setMsg] = useState('')

  const load = () => supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(300)
    .then(({ data }) => setOrders(data || []))
  useEffect(() => { load() }, [])

  const update = async (id, patch) => {
    const { error } = await supabase.from('orders').update(patch).eq('id', id)
    if (error) setMsg(error.message)
    load()
  }
  async function sendSms(o) {
    setMsg(`Sending SMS for ${o.order_code}...`)
    try {
      const r = await fetch('/api/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ order_id: o.id })
      })
      const j = await r.json().catch(() => ({}))
      setMsg(r.ok ? `Gateway replied for ${o.order_code}: ${j.gateway}` : `SMS failed: ${j.error || r.status}`)
    } catch { setMsg('SMS failed: /api/send-sms is only available on Vercel (or `vercel dev`).') }
    load()
  }

  const count = (s) => orders.filter((o) => o.status === s).length
  const revenue = orders.filter((o) => o.status === 'delivered').reduce((a, o) => a + Number(o.total), 0)
  const list = filter === 'all' ? orders : orders.filter((o) => o.status === filter)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[['Pending', count('pending')], ['Confirmed', count('confirmed')], ['Shipped', count('shipped')], ['Delivered revenue', taka(revenue)]].map(([k, v]) => (
          <div key={k} className="bg-white border rounded-2xl p-3"><p className="text-xs text-gray-500">{k}</p><p className="text-xl font-bold">{v}</p></div>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {['all', ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-full text-sm capitalize whitespace-nowrap ${filter === s ? 'bg-gray-800 text-white' : 'bg-white border'}`}>{s}</button>
        ))}
      </div>
      {msg && <p className="text-sm bg-blue-50 text-blue-800 rounded-xl p-3 break-words">{msg}</p>}

      {list.length === 0 && <p className="text-center text-gray-400 py-10">No orders here yet.</p>}
      {list.map((o) => (
        <article key={o.id} className="bg-white border rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <b>#{o.order_code}</b> <span className="text-gray-400 text-sm">{new Date(o.created_at).toLocaleString()}</span>
              <p className="font-medium">{o.customer_name} · <a className="text-brand-dark underline" href={`tel:${o.phone}`}>{o.phone}</a></p>
              <p className="text-sm text-gray-600">{o.address} ({o.area === 'inside_dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'})</p>
            </div>
            <div className="text-right"><p className="text-xl font-bold text-brand-dark">{taka(o.total)}</p><p className="text-xs text-gray-500">incl. delivery {taka(o.delivery_charge)}</p></div>
          </div>

          <ul className="text-sm space-y-1">
            {o.order_items.map((i) => <li key={i.id}>{i.product_name} — {[i.size, i.color].filter(Boolean).join(', ')} × {i.quantity} ({taka(i.unit_price)})</li>)}
          </ul>

          <div className="flex flex-wrap items-center gap-3 text-sm bg-gray-50 rounded-xl p-3">
            <span><b>{PAY[o.payment_method]}</b></span>
            {o.payment_method !== 'cod' && (
              <>
                <span>From: {o.sender_number}</span>
                <span>TrxID: <code className="bg-white border px-1.5 py-0.5 rounded">{o.trx_id}</code></span>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={o.payment_verified} onChange={(e) => update(o.id, { payment_verified: e.target.checked })} className="accent-orange-500 w-4 h-4" />
                  Payment verified
                </label>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select value={o.status} onChange={(e) => update(o.id, { status: e.target.value })} className="border rounded-xl px-3 py-2 capitalize">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button onClick={() => sendSms(o)} className="bg-brand text-white font-semibold rounded-xl px-4 py-2">Send SMS</button>
            {o.sms_sent_at && <span className="text-xs text-green-700">SMS sent {new Date(o.sms_sent_at).toLocaleString()}</span>}
          </div>
        </article>
      ))}
    </div>
  )
  }
