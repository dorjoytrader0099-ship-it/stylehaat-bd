import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { uploadImage } from '../../lib/upload'
import { taka } from '../../lib/utils'

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'Free Size']
const blank = { name: '', description: '', category: 'boys', original_price: '', discount_price: '', sizes: ['S', 'M', 'L', 'XL'], colors: [], images: [], is_flash_sale: false, is_active: true }
const inp = 'w-full border rounded-xl px-3 py-2'

export default function AdminProducts() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const load = () => supabase.from('products').select('*').order('created_at', { ascending: false }).then(({ data }) => setItems(data || []))
  useEffect(() => { load() }, [])
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  async function onFiles(e) {
    setBusy(true); setErr('')
    try {
      const urls = await Promise.all([...e.target.files].map((f) => uploadImage('product-images', f)))
      set('images', [...form.images, ...urls])
    } catch (x) { setErr('Upload failed: ' + x.message) }
    setBusy(false); e.target.value = ''
  }

  async function save(e) {
    e.preventDefault(); setBusy(true); setErr('')
    const row = {
      name: form.name.trim(), description: form.description, category: form.category,
      original_price: Number(form.original_price), discount_price: form.discount_price === '' ? null : Number(form.discount_price),
      sizes: form.sizes, colors: form.colors.filter((c) => c.name), images: form.images,
      is_flash_sale: form.is_flash_sale, is_active: form.is_active
    }
    if (!row.sizes.length) { setBusy(false); return setErr('Pick at least one size.') }
    const q = form.id ? supabase.from('products').update(row).eq('id', form.id) : supabase.from('products').insert(row)
    const { error } = await q
    setBusy(false)
    if (error) return setErr(error.message)
    setForm(null); load()
  }

  async function remove(p) {
    if (!confirm(`Delete "${p.name}"? Past orders keep their details.`)) return
    await supabase.from('products').delete().eq('id', p.id); load()
  }

  if (form) return (
    <form onSubmit={save} className="bg-white border rounded-2xl p-4 space-y-3 max-w-xl">
      <h2 className="font-bold text-lg">{form.id ? 'Edit product' : 'Add product'}</h2>
      <input required placeholder="Product name" className={inp} value={form.name} onChange={(e) => set('name', e.target.value)} />
      <textarea placeholder="Description (optional)" rows={2} className={inp} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
      <select className={inp} value={form.category} onChange={(e) => set('category', e.target.value)}>
        <option value="boys">Boys (ছেলেদের পোশাক)</option><option value="girls">Girls (মেয়েদের পোশাক)</option><option value="saree">Saree (শাড়ি)</option>
      </select>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">Original price (৳)<input required type="number" min="0" className={inp} value={form.original_price} onChange={(e) => set('original_price', e.target.value)} /></label>
        <label className="text-sm">Discount price (৳)<input type="number" min="0" max={form.original_price || undefined} className={inp} value={form.discount_price ?? ''} onChange={(e) => set('discount_price', e.target.value)} /></label>
      </div>

      <div>
        <p className="text-sm font-medium mb-1">Sizes</p>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((z) => (
            <button type="button" key={z} onClick={() => set('sizes', form.sizes.includes(z) ? form.sizes.filter((x) => x !== z) : [...form.sizes, z])}
              className={`px-3 py-1 rounded-full border text-sm ${form.sizes.includes(z) ? 'bg-brand text-white border-brand' : ''}`}>{z}</button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium mb-1">Colors</p>
        {form.colors.map((c, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input type="color" value={c.hex} onChange={(e) => set('colors', form.colors.map((x, k) => k === i ? { ...x, hex: e.target.value } : x))} className="w-11 h-10 rounded border" />
            <input placeholder="Color name (e.g. Black)" className={inp} value={c.name} onChange={(e) => set('colors', form.colors.map((x, k) => k === i ? { ...x, name: e.target.value } : x))} />
            <button type="button" onClick={() => set('colors', form.colors.filter((_, k) => k !== i))} className="px-2 text-gray-400 text-xl">×</button>
          </div>
        ))}
        <button type="button" onClick={() => set('colors', [...form.colors, { name: '', hex: '#111111' }])} className="text-sm text-brand-dark font-semibold">+ Add color</button>
      </div>

      <div>
        <p className="text-sm font-medium mb-1">Images (first one is the cover)</p>
        <div className="flex flex-wrap gap-2 mb-2">
          {form.images.map((u, i) => (
            <div key={u} className="relative w-20 h-20">
              <img src={u} alt="" className="w-full h-full object-cover rounded-lg border" />
              <button type="button" onClick={() => set('images', form.images.filter((_, k) => k !== i))} className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full text-sm">×</button>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" multiple onChange={onFiles} disabled={busy} className="text-sm" />
        <p className="text-xs text-gray-400 mt-1">Tip: use photos under 500 KB so the store loads fast on mobile data.</p>
      </div>

      <label className="flex items-center gap-2"><input type="checkbox" className="accent-orange-500 w-4 h-4" checked={form.is_flash_sale} onChange={(e) => set('is_flash_sale', e.target.checked)} /> Show in Flash Sale</label>
      <label className="flex items-center gap-2"><input type="checkbox" className="accent-orange-500 w-4 h-4" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Visible in store</label>

      {err && <p className="text-sm text-red-600 bg-red-50 rounded-lg p-2">{err}</p>}
      <div className="flex gap-2">
        <button disabled={busy} className="bg-brand text-white font-semibold rounded-xl px-6 py-2.5 disabled:opacity-60">{busy ? 'Working...' : 'Save product'}</button>
        <button type="button" onClick={() => { setForm(null); setErr('') }} className="px-4 text-gray-500">Cancel</button>
      </div>
    </form>
  )

  return (
    <div className="space-y-3">
      <button onClick={() => setForm({ ...blank })} className="bg-brand text-white font-semibold rounded-xl px-5 py-2.5">+ Add product</button>
      {items.length === 0 && <p className="text-gray-400 py-8 text-center">No products yet. Add your first one.</p>}
      <div className="grid sm:grid-cols-2 gap-3">
        {items.map((p) => (
          <div key={p.id} className={`bg-white border rounded-2xl p-3 flex gap-3 ${p.is_active ? '' : 'opacity-60'}`}>
            <div className="w-20 h-24 bg-brand-soft rounded-lg overflow-hidden shrink-0">{p.images[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}</div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{p.name}</p>
              <p className="text-xs text-gray-500 capitalize">{p.category}{p.is_flash_sale && ' · flash sale'}{!p.is_active && ' · hidden'}</p>
              <p className="text-sm"><b>{taka(p.discount_price ?? p.original_price)}</b> {p.discount_price && <s className="text-gray-400">{taka(p.original_price)}</s>}</p>
              <div className="flex gap-3 mt-2 text-sm">
                <button onClick={() => setForm({ ...p })} className="text-brand-dark font-semibold">Edit</button>
                <button onClick={() => remove(p)} className="text-red-600">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
