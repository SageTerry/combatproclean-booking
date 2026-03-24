import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Clock, CheckCircle2, CalendarDays, TrendingUp } from 'lucide-react'
import { supabase } from '../lib/supabase'

const STATUS_BADGE = {
  pending:   'badge-pending',
  confirmed: 'badge-confirmed',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
}

function StatCard({ icon, label, value, sub, color = 'text-white' }) {
  return (
    <div className="card flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color} bg-current/10`}>
        <span className={color}>{icon}</span>
      </div>
      <div>
        <p className="text-white/50 text-sm">{label}</p>
        <p className="text-white text-2xl font-bold font-display">{value}</p>
        {sub && <p className="text-white/35 text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats]     = useState({ total: 0, pending: 0, confirmed: 0, completed: 0 })
  const [recent, setRecent]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: all }, { data: rec }] = await Promise.all([
        supabase.from('bookings').select('status'),
        supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(8),
      ])

      if (all) {
        setStats({
          total:     all.length,
          pending:   all.filter((b) => b.status === 'pending').length,
          confirmed: all.filter((b) => b.status === 'confirmed').length,
          completed: all.filter((b) => b.status === 'completed').length,
        })
      }
      if (rec) setRecent(rec)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-white/40 text-sm mt-1">Overview of all bookings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<TrendingUp size={20} />}  label="Total Bookings" value={stats.total}     color="text-brand-blue" />
        <StatCard icon={<Clock size={20} />}        label="Pending"        value={stats.pending}   color="text-amber-400" />
        <StatCard icon={<CheckCircle2 size={20} />} label="Confirmed"      value={stats.confirmed} color="text-brand-blue" />
        <StatCard icon={<CalendarDays size={20} />} label="Completed"      value={stats.completed} color="text-green-400" />
      </div>

      {/* Recent bookings */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-display font-semibold text-white">Recent Bookings</h2>
          <Link to="/admin/bookings" className="text-brand-blue text-sm hover:text-sky-400 transition-colors flex items-center gap-1">
            View all <ClipboardList size={14} />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="px-6 py-12 text-center text-white/30 text-sm">No bookings yet.</div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {recent.map((b) => (
              <div key={b.id} className="px-6 py-4 flex items-center gap-4 hover:bg-white/[0.02] transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">{b.name}</p>
                  <p className="text-white/40 text-xs mt-0.5">{b.service} · {b.vehicle} · {b.city}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-white/60 text-xs">{b.date}</p>
                  <span className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_BADGE[b.status] || ''}`}>
                    {b.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="flex gap-4 flex-wrap">
        <Link to="/admin/bookings" className="btn-primary">
          <ClipboardList size={16} /> Manage Bookings
        </Link>
        <Link to="/admin/calendar" className="btn-ghost">
          <CalendarDays size={16} /> View Calendar
        </Link>
      </div>
    </div>
  )
}
