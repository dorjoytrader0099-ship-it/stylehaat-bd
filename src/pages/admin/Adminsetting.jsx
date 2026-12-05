import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { uploadImage } from '../../lib/upload'

const inp = 'w-full border rounded-xl px-3 py-2'
const Field = ({ label, hint, children }) => <label className="block text-sm font-medium">{label}{children}{hint && <span className="block text-xs text-gray-400 font-normal mt-0.5">{hint}</span>}</label>

export default function AdminSettings() {
  const [s, setS] = useState(null)
  const [sms, setSms] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.from('settings').select('*').eq('id', 1).single().then(({ data }) => setS(data))
    supabase.from('sms_settings').select('*').eq('id', 1).single().then(({ data }) => setSms(data))
  }, [])
  if (!s || !sms) return <p className="text-gray-400">Loading...</p>

  const set = (k) => (e) => setS({ ...s, [k]: e.target.value })
  const setM = (k) => (e) => setSms({ ...sms, [k]: e.target.value })
  async function pick(k, e) {
    const f = e.target.files[0]; if (!f) return
    setBusy(true)
    try { setS({ ...s, [k]: await uploadImage('site-assets', f) }) } catch (x) { setMsg('Upload failed: ' + x.message) }
    setBusy(false)
  }
  async function save(e) {
    e.preventDefault(); setBusy(true); setMsg('')
    const a = await supabase.from('settings').update({
      store_name: s.store_name, logo_url: s.logo_url || null, hero_banner_url: s.hero_banner_url || null,
      hero_title: s.hero_title, hero_subtitle: s.hero_subtitle,
      delivery_inside: Number(s.delivery_inside), delivery_outside: Number(s.delivery_outside),
      whatsapp_number: s.whatsapp_number, bkash_number: s.bkash_number, nagad_number: s.nagad_number
    }).eq('id', 1)
    const b = await supabase.from('sms_settings').update({ api_url: sms.api_url, api_key: sms.api_key, sender_id: sms.sender_id, template: sms.template }).eq('id', 1)
    setBusy(false)
    setMsg(a.error || b.error ? (a.error || b.error).message : 'Saved. Refresh the store to see changes.')
  }

  return (
    <form onSubmit={save} className="bg-white border rounded-2xl p-4 space-y-4 max-w-xl">
      <h2 className="font-bold text-lg">Store</h2>
      <Field label="Store name"><input className={inp} value={s.store_name} onChange={set('store_name')} /></Field>
      <Field label="Logo" hint="Upload an image, or leave empty to use the built-in StyleHaat logo.">
        {s.logo_url && <img src={s.logo_url} alt="" className="h-10 my-2" />}
        <input type="file" accept="image/*" onChange={(e) => pick('logo_url', e)} className="block text-sm" />
        {s.logo_url && <button type="button" onClick={() => setS({ ...s, logo_url: null })} className="text-xs text-red-600">Remove logo</button>}
      </Field>
      <Field label="Hero banner image">
        {s.hero_banner_url && <img src={s.hero_banner_url} alt="" className="h-24 rounded-lg my-2 object-cover" />}
        <input type="file" accept="image/*" onChange={(e) => pick('hero_banner_url', e)} className="block text-sm" />
      </Field>
      <Field label="Banner headline"><input className={inp} value={s.hero_title || ''} onChange={set('hero_title')} /></Field>
      <Field label="Banner subtitle"><input className={inp} value={s.hero_subtitle || ''} onChange={set('hero_subtitle')} /></Field>

      <h2 className="font-bold text-lg pt-2">Delivery & payment</h2>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Inside Dhaka (৳)"><input type="number" min="0" className={inp} value={s.delivery_inside} onChange={set('delivery_inside')} /></Field>
        <Field label="Outside Dhaka (৳)"><input type="number" min="0" className={inp} value={s.delivery_outside} onChange={set('delivery_outside')} /></Field>
      </div>
      <Field label="WhatsApp number" hint="With country code, e.g. 8801712345678"><input className={inp} value={s.whatsapp_number || ''} onChange={set('whatsapp_number')} /></Field>
      <Field label="bKash number"><input className={inp} value={s.bkash_number || ''} onChange={set('bkash_number')} /></Field>
      <Field label="Nagad number"><input className={inp} value={s.nagad_number || ''} onChange={set('nagad_number')} /></Field>

      <h2 className="font-bold text-lg pt-2">SMS gateway</h2>
      <p className="text-xs text-gray-500 -mt-3">Stored privately. Only the server function can use the key.</p>
      <Field label="API URL" hint="e.g. http://bulksmsbd.net/api/smsapi"><input className={inp} value={sms.api_url || ''} onChange={setM('api_url')} /></Field>
      <Field label="API key"><input type="password" className={inp} value={sms.api_key || ''} onChange={setM('api_key')} autoComplete="off" /></Field>
      <Field label="Sender ID"><input className={inp} value={sms.sender_id || ''} onChange={setM('sender_id')} /></Field>
      <Field label="SMS text" hint="Placeholders: {order_code} {total} {name}"><textarea rows={3} className={inp} value={sms.template || ''} onChange={setM('template')} /></Field>

      {msg && <p className="text-sm bg-blue-50 text-blue-800 rounded-xl p-3">{msg}</p>}
      <button disabled={busy} className="bg-brand text-white font-semibold rounded-xl px-6 py-2.5 disabled:opacity-60">{busy ? 'Working...' : 'Save settings'}</button>
    </form>
  )
}
