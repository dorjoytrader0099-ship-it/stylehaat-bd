import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'
import { taka, priceOf, discountPct } from '../lib/utils'

const inp = 'w-full border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-brand focus:ring-2 focus:ring-orange-100'
const Row = ({ k, v }) => <div className="flex justify-between gap-3"><span className="text-gray-600">{k}</span><span>{v}</span></div>

export default function OrderModal({ product: p, onClose }) {
  const s = useSettings()
  const nav = useNavigate()
  const [img, setImg] = useState(0)
  const [color, setColor] = useState(p.colors?.[0]?.name || '')
  const [size, setSize] = useState(p.sizes?.[0] || '')
  const [qty, setQty] = useState(1)
  const [f, setF] = useState({ name: '', phone: localStorage.getItem('sh_phone') || '', area: 'inside_dhaka', address: '', payment: 'cod', sender: '', trx: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const ship = f.area === 'inside_dhaka' ? s.delivery_inside : s.delivery_outside
  const sub = priceOf(p) * qty
  const off = discountPct(p)

  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr('')
    const { data, error } = await supabase.rpc('place_order', {
      p_name: f.name, p_phone: f.phone, p_area: f.area, p_address: f.address,
      p_payment: f.payment, p_sender: f.sender, p_trx: f.trx,
      p_items: [{ product_id: p.id, size, color, quantity: qty }]
    })
    setBusy(false)
    if (error) return setErr(error.message)
    localStorage.setItem('sh_phone', f.phone)
    setDone(data)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="bg-white w-full sm:max-w-md max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className="p-6 text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-100 text-green-600 text-3xl grid place-items-center">✓</div>
            <h2 className="text-xl font-bold">অর্ডার সম্পন্ন হয়েছে!</h2>
            <div className="bg-brand-soft rounded-2xl p-4 text-left space-y-1">
              <Row k="অর্ডার আইডি" v={<b>{done.order_code}</b>} />
              <Row k="নাম" v={f.name} />
              <Row k="মোবাইল" v={f.phone} />
              <Row k="মোট (ডেলিভারিসহ)" v={<b className="text-brand-dark">{taka(done.total)}</b>} />
              <Row k="পেমেন্ট" v={{ cod: 'ক্যাশ অন ডেলিভারি', bkash: 'bKash', nagad: 'Nagad' }[f.payment]} />
            </div>
            <p className="text-sm text-gray-500">অর্ডার আইডি সেভ করে রাখুন। মোবাইল নম্বর দিয়ে যেকোনো সময় স্ট্যাটাস দেখতে পারবেন।</p>
            <button onClick={() => nav('/orders?phone=' + f.phone)} className="w-full bg-brand text-white font-semibold rounded-xl py-3">অর্ডার স্ট্যাটাস দেখুন</button>
            <button onClick={onClose} className="w-full text-gray-500 py-2">আরও কেনাকাটা করুন</button>
          </div>
        ) : (
          <form onSubmit={submit} className="p-4 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg">অর্ডার করুন</h2>
              <button type="button" onClick={onClose} className="text-2xl text-gray-400 px-2" aria-label="বন্ধ করুন">×</button>
            </div>

            <div>
              <div className="aspect-square bg-brand-soft rounded-2xl overflow-hidden">
                {p.images?.[img] && <img src={p.images[img]} alt={p.name} className="w-full h-full object-cover" />}
              </div>
              {p.images?.length > 1 && (
                <div className="flex gap-2 mt-2 overflow-x-auto no-scrollbar">
                  {p.images.map((u, i) => (
                    <button type="button" key={u} onClick={() => setImg(i)} className={`w-14 h-14 shrink-0 rounded-lg overflow-hidden border-2 ${i === img ? 'border-brand' : 'border-transparent'}`}>
                      <img src={u} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-semibold">{p.name}</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-brand-dark">{taka(priceOf(p))}</span>
                {off > 0 && <><span className="text-sm text-gray-400 line-through">{taka(p.original_price)}</span><span className="text-xs bg-brand text-white rounded-full px-2 py-0.5">-{off}%</span></>}
              </div>
            </div>

            {p.colors?.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1.5">রং: <span className="text-gray-500">{color}</span></p>
                <div className="flex gap-2.5">
                  {p.colors.map((c) => (
                    <button type="button" key={c.name} title={c.name} onClick={() => setColor(c.name)}
                      className={`w-9 h-9 rounded-full border-2 ${color === c.name ? 'ring-2 ring-brand ring-offset-2 border-white' : 'border-gray-200'}`}
                      style={{ background: c.hex }} />
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-sm font-medium mb-1.5">সাইজ</p>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map((z) => (
                  <button type="button" key={z} onClick={() => setSize(z)}
                    className={`px-4 py-1.5 rounded-full border text-sm font-medium ${size === z ? 'bg-brand text-white border-brand' : 'border-gray-300'}`}>{z}</button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">পরিমাণ</span>
              <div className="flex items-center border border-gray-200 rounded-xl">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 text-xl">−</button>
                <span className="w-8 text-center font-semibold">{qty}</span>
                <button type="button" onClick={() => setQty(Math.min(20, qty + 1))} className="w-10 h-10 text-xl">+</button>
              </div>
            </div>

            <hr className="border-orange-100" />

            <label className="block"><span className="text-sm font-medium">আপনার নাম</span>
              <input required className={inp} value={f.name} onChange={set('name')} autoComplete="name" /></label>
            <label className="block"><span className="text-sm font-medium">মোবাইল নম্বর</span>
              <input required inputMode="numeric" placeholder="01XXXXXXXXX" className={inp} value={f.phone} onChange={set('phone')} autoComplete="tel" /></label>

            <div>
              <span className="text-sm font-medium">ডেলিভারি এলাকা</span>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {[['inside_dhaka', 'ঢাকার ভিতরে', s.delivery_inside], ['outside_dhaka', 'ঢাকার বাইরে', s.delivery_outside]].map(([v, l, c]) => (
                  <button type="button" key={v} onClick={() => setF({ ...f, area: v })}
                    className={`rounded-xl border p-2.5 text-sm ${f.area === v ? 'border-brand bg-brand-soft font-semibold' : 'border-gray-200'}`}>{l}<br /><span className="text-brand-dark">{taka(c)}</span></button>
                ))}
              </div>
            </div>

            <label className="block"><span className="text-sm font-medium">সম্পূর্ণ ঠিকানা</span>
              <textarea required rows={2} className={inp} value={f.address} onChange={set('address')} placeholder="বাসা/রোড, থানা, জেলা" autoComplete="street-address" /></label>

            <div>
              <span className="text-sm font-medium">পেমেন্ট</span>
              <div className="space-y-2 mt-1">
                {[['cod', 'ক্যাশ অন ডেলিভারি'], ['bkash', 'bKash'], ['nagad', 'Nagad']].map(([v, l]) => (
                  <label key={v} className={`flex items-center gap-3 border rounded-xl p-3 ${f.payment === v ? 'border-brand bg-brand-soft' : 'border-gray-200'}`}>
                    <input type="radio" name="pay" checked={f.payment === v} onChange={() => setF({ ...f, payment: v })} className="accent-orange-500" />
                    <span className="font-medium">{l}</span>
                  </label>
                ))}
              </div>
              {f.payment !== 'cod' && (
                <div className="mt-3 bg-brand-soft rounded-xl p-3 space-y-2 text-sm">
                  <p>নিচের নম্বরে <b>Send Money</b> করুন: <b className="text-brand-dark text-base">{f.payment === 'bkash' ? s.bkash_number : s.nagad_number}</b></p>
                  <p>পরিমাণ: <b>{taka(sub + ship)}</b>। এরপর যে নম্বর থেকে পাঠিয়েছেন ও TrxID লিখুন।</p>
                  <input required inputMode="numeric" placeholder="প্রেরকের নম্বর" className={inp} value={f.sender} onChange={set('sender')} />
                  <input required placeholder="TrxID (যেমন 9AB3XYZ12)" className={inp + ' uppercase'} value={f.trx} onChange={set('trx')} />
                </div>
              )}
            </div>

            <div className="bg-gray-50 rounded-xl p-3 text-sm space-y-1">
              <Row k={`পণ্যের দাম (${qty}টি)`} v={taka(sub)} />
              <Row k="ডেলিভারি চার্জ" v={taka(ship)} />
              <div className="border-t pt-1"><Row k={<b>মোট</b>} v={<b className="text-lg text-brand-dark">{taka(sub + ship)}</b>} /></div>
            </div>

            {err && <p className="text-red-600 text-sm bg-red-50 rounded-lg p-2">{err}</p>}
            <button disabled={busy} className="w-full bg-brand hover:bg-brand-dark disabled:opacity-60 text-white font-bold rounded-xl py-3.5 text-lg">
              {busy ? 'অর্ডার হচ্ছে...' : `অর্ডার নিশ্চিত করুন • ${taka(sub + ship)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
