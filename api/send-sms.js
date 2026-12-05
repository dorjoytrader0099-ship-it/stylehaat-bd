// Vercel serverless function: POST /api/send-sms  { order_id }
// Needs env vars (Vercel → Settings → Environment Variables):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   (never prefix these with VITE_)
import { createClient } from '@supabase/supabase-js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })

  // 1) Caller must be a logged-in admin
  const token = (req.headers.authorization || '').replace('Bearer ', '')
  const { data: { user } } = await sb.auth.getUser(token)
  if (!user) return res.status(401).json({ error: 'Not logged in' })
  const { data: adm } = await sb.from('admins').select('user_id').eq('user_id', user.id).maybeSingle()
  if (!adm) return res.status(403).json({ error: 'Not an admin' })

  // 2) Load order + private SMS settings
  const { order_id } = req.body || {}
  const [{ data: o }, { data: c }] = await Promise.all([
    sb.from('orders').select('*').eq('id', order_id).maybeSingle(),
    sb.from('sms_settings').select('*').eq('id', 1).maybeSingle()
  ])
  if (!o) return res.status(404).json({ error: 'Order not found' })
  if (!c?.api_url || !c?.api_key) return res.status(400).json({ error: 'Set SMS API URL and key in Settings first' })

  const message = (c.template || 'Order {order_code} confirmed. Total ৳{total}.')
    .replaceAll('{order_code}', o.order_code).replaceAll('{total}', o.total)
    .replaceAll('{name}', o.customer_name)

  // 3) Call the gateway (BulkSMSBD-style query parameters; edit here if your gateway differs)
  const url = new URL(c.api_url)
  url.searchParams.set('api_key', c.api_key)
  url.searchParams.set('type', 'text')
  url.searchParams.set('number', '88' + o.phone)
  url.searchParams.set('senderid', c.sender_id || '')
  url.searchParams.set('message', message)

  try {
    const r = await fetch(url)
    const body = (await r.text()).slice(0, 200)
    if (!r.ok) return res.status(502).json({ error: 'Gateway HTTP ' + r.status, gateway: body })
    await sb.from('orders').update({ sms_sent_at: new Date().toISOString() }).eq('id', o.id)
    return res.json({ ok: true, gateway: body })
  } catch (e) {
    return res.status(502).json({ error: 'Gateway unreachable: ' + e.message })
  }
}
