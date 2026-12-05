import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { SettingsProvider, useSettings } from './lib/settings'
import Home from './pages/Home'
import Orders from './pages/Orders'
import Admin from './pages/Admin'

function Shell() {
  const s = useSettings()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const wa = 'https://wa.me/' + (s.whatsapp_number || '').replace(/\D/g, '')
  const item = 'flex flex-col items-center gap-0.5 text-xs py-2 flex-1'

  const toCategories = () => {
    if (pathname !== '/') nav('/')
    setTimeout(() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white pb-20 shadow-sm">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/orders" element={<Orders />} />
      </Routes>

      <a href={wa} target="_blank" rel="noreferrer" aria-label="WhatsApp"
        className="fixed bottom-20 right-4 z-40 w-14 h-14 rounded-full bg-green-500 text-white text-2xl grid place-items-center shadow-lg">💬</a>

      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-orange-100 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-md mx-auto flex">
          <NavLink to="/" end className={({ isActive }) => `${item} ${isActive ? 'text-brand font-semibold' : 'text-gray-500'}`}><span className="text-xl">🏠</span>হোম</NavLink>
          <button onClick={toCategories} className={`${item} text-gray-500`}><span className="text-xl">▦</span>ক্যাটাগরি</button>
          <NavLink to="/orders" className={({ isActive }) => `${item} ${isActive ? 'text-brand font-semibold' : 'text-gray-500'}`}><span className="text-xl">🧾</span>আমার অর্ডার</NavLink>
          <a href={wa} target="_blank" rel="noreferrer" className={`${item} text-gray-500`}><span className="text-xl">💬</span>WhatsApp</a>
        </div>
      </nav>
    </div>
  )
}

export default function App() {
  const { pathname } = useLocation()
  return <SettingsProvider>{pathname.startsWith('/admin') ? <Admin /> : <Shell />}</SettingsProvider>
}
