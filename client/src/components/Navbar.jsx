import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, ClipboardList, LogOut } from 'lucide-react'
import { supabase } from '../lib/supabase'

const navItems = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'Bookings',  to: '/admin/bookings',  icon: <ClipboardList size={18} /> },
  { label: 'Calendar',  to: '/admin/calendar',  icon: <CalendarDays size={18} /> },
]

export default function Navbar() {
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-brand-slate/90 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Combat Pro Clean" className="h-9 w-auto object-contain" />
            <span className="font-ops text-base tracking-wider text-white hidden sm:block">
              Combat Pro Clean
            </span>
            <span className="text-white/30 text-sm hidden sm:block">· Admin</span>
          </div>

          <nav className="flex items-center gap-1">
            {navItems.map(({ label, to, icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-brand-blue/20 text-brand-blue'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {icon}
                <span className="hidden sm:block">{label}</span>
              </NavLink>
            ))}

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-red-400 hover:bg-red-400/10 transition-colors duration-200 ml-2"
            >
              <LogOut size={18} />
              <span className="hidden sm:block">Sign Out</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
