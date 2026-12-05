import { useEffect, useState } from 'react'
import { Routes, Route, NavLink } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Logo from '../components/Logo'
import AdminOrders from './admin/AdminOrders'
import AdminProducts from './admin/AdminProducts'
import AdminSettings from './admin/AdminSettings'

function Login({ onDone }) {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
    if (error) { setErr(error.message); setBusy(false) } else onDone()
  }
  return (
    <div className="min-h-screen grid place-items-center bg-brand-soft p-4">
      <form onSubmit={submit} className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-3 shadow">
        <Logo className="h-10 mx-auto" />
        <h1 className="text-center font-bold">Admin login</h1>
        <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded-xl px-3 py-2.5" />
        <input type="password" required placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} className="w-full border rounded-xl px-3 py-2.5" />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button disabled={busy} className="w-full bg-brand text-white font-semibold rounded-xl py-3">{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </div>
  )
}

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session) return setIsAdmin(null)
    supabase.rpc('is_admin').then(({ data }) => setIsAdmin(!!data))
  }, [session])

  if (session === undefined) return <p className="p-8 text-center text-gray-400">Loading...</p>
  if (!session) return <Login onDone={() => {}} />
  if (isAdmin === null) return <p className="p-8 text-center text-gray-400">Checking access...</p>
  if (!isAdmin) return (
    <div className="p-8 text-center space-y-3">
      <p>This account is not an admin. Add it to the <code>admins</code> table (see the bottom of the SQL file).</p>
      <button onClick={() => supabase.auth.signOut()} className="underline">Sign out</button>
    </div>
  )

  const tab = ({ isActive }) => `px-4 py-2 rounded-full text-sm font-semibold ${isActive ? 'bg-brand text-white' : 'bg-white border text-gray-600'}`
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <Logo className="h-8" />
        <button onClick={() => supabase.auth.signOut()} className="text-sm text-gray-500">Sign out</button>
      </header>
      <div className="max-w-5xl mx-auto p-4 space-y-4">
        <nav className="flex gap-2">
          <NavLink to="/admin" end className={tab}>Orders</NavLink>
          <NavLink to="/admin/products" className={tab}>Products</NavLink>
          <NavLink to="/admin/settings" className={tab}>Settings</NavLink>
        </nav>
        <Routes>
          <Route index element={<AdminOrders session={session} />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="settings" element={<AdminSettings />} />
        </Routes>
      </div>
    </div>
  )
      }
