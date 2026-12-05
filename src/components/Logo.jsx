import { useSettings } from '../lib/settings'

export default function Logo({ className = 'h-9' }) {
  const { logo_url, store_name } = useSettings()
  if (logo_url) return <img src={logo_url} alt={store_name} className={className} />
  return (
    <svg className={className} viewBox="0 0 180 45" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="StyleHaat BD">
      <rect x="2" y="5" width="35" height="35" rx="8" fill="#F97316" />
      <path d="M12 18C12 14.5 15 12 19.5 12C24 12 27 14.5 27 18C27 21.5 23 22.5 19.5 23.5C16 24.5 12 25.5 12 29C12 32.5 15 35 19.5 35C24 35 27 32.5 27 29" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <text x="45" y="25" fontFamily="sans-serif" fontWeight="800" fontSize="20" fill="#1F2937">StyleHaat</text>
      <text x="45" y="38" fontFamily="sans-serif" fontWeight="600" fontSize="10" fill="#F97316" letterSpacing="1.5">BANGLADESH</text>
    </svg>
  )
}
