import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase'

const defaults = {
  store_name: 'StyleHaat BD', logo_url: null, hero_banner_url: null,
  hero_title: 'ঈদ ফ্ল্যাশ সেল — ৫০% পর্যন্ত ছাড়!', hero_subtitle: 'ছেলে, মেয়ে ও শাড়ির নতুন কালেকশন',
  delivery_inside: 70, delivery_outside: 130,
  whatsapp_number: '', bkash_number: '', nagad_number: ''
}
const Ctx = createContext(defaults)
export const useSettings = () => useContext(Ctx)

export function SettingsProvider({ children }) {
  const [s, setS] = useState(defaults)
  useEffect(() => {
    supabase.from('settings').select('*').eq('id', 1).single().then(({ data }) => {
      if (data) { setS({ ...defaults, ...data }); document.title = data.store_name }
    })
  }, [])
  return <Ctx.Provider value={s}>{children}</Ctx.Provider>
}
