import { useEffect, useState } from 'react'
import { Check, X, CheckCircle2, Phone, Mail, MapPin, Loader2, Ban } from 'lucide-react'
import { supabase } from '../lib/supabase'

const STATUSES = ['all', 'pending', 'confirmed', 'completed', 'cancelled']

const STATUS_BADGE = {
  pending:   'badge-pending',
  confirmed: 'badge-confirmed',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
}

const STATUS_ACTIONS = {
  pending:   ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

const ACTION_META = {
  confirmed: { label: 'Confirm',   icon: <Check size={14} />,        cls: 'text-brand-blue  hover:bg-brand-blue/15  border-brand-blue/30' },
  completed: { label: 'Complete',  icon: <CheckCircle2 size={14} />, cls: 'text-green-400   hover:bg-green-400/15   border-green-400/30' },
  cancelled: { label: 'Cancel',    icon: <Ban size={14} />,          cls: 'text-red-400     hover:bg-red-400/15     border-red-400/30' },
}

export default function Bookings() {
  const [bookings, setBookings] = useState([])
  const [filter, setFilter]     = useState('all')
  const [loading, setLoading]   = useState(true)
  const [updating, setUpdating] = useState(null) // id of row being updated
  const [expanded, setExpanded] = useState(null) // id of expanded row

  const load = async () => {
    setLoading(true)
    const query = supabase.from('bookings').select('*').order('date', { ascending: true })
    const { data } = await query
    if (data) setBookings(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter)

  const updateStatus = async (id, status) => {
    setUpdating(id)
    await supabase.from('bookings').update({ status }).eq('id', id)
    setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status } : b))
    setUpdating(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Bookings</h1>
        <p className="text-white/40 text-sm mt-1">{bookings.length} total bookings</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors duration-200 ${
              filter === s
                ? 'bg-brand-blue text-white'
                : 'bg-white/5 text-white/50 hover:text-white hover:bg-white/10'
            }`}
          >
            {s}
            {s !== 'all' && (
              <span className="ml-1.5 opacity-60">
                ({bookings.filter((b) => b.status === s).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-6 h-6 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12 text-white/30">No {filter !== 'all' ? filter : ''} bookings found.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => {
            const isExpanded = expanded === b.id
            const actions = STATUS_ACTIONS[b.status] || []

            return (
              <div key={b.id} className="card p-0 overflow-hidden">
                {/* Row header */}
                <button
                  onClick={() => setExpanded(isExpanded ? null : b.id)}
                  className="w-full px-5 py-4 flex items-center gap-4 hover:bg-white/[0.03] transition-colors text-left"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-white font-medium">{b.name}</span>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_BADGE[b.status]}`}>
                        {b.status}
                      </span>
                    </div>
                    <p className="text-white/40 text-xs mt-0.5">
                      {b.service} · {b.vehicle} · {b.city} · {b.date}
                    </p>
                  </div>
                  <div className="text-white/30 text-lg shrink-0">{isExpanded ? '▲' : '▼'}</div>
                </button>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="border-t border-white/10 px-5 py-4 space-y-4">
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-white/60"><Mail size={14} className="text-brand-blue shrink-0" />{b.email}</div>
                      <div className="flex items-center gap-2 text-white/60"><Phone size={14} className="text-brand-blue shrink-0" />{b.phone}</div>
                      <div className="flex items-center gap-2 text-white/60"><MapPin size={14} className="text-brand-blue shrink-0" />{b.address}</div>
                      <div className="flex items-center gap-2 text-white/60">
                        <span className="text-white/30 text-xs">Booked:</span>
                        {new Date(b.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    {b.notes && (
                      <div className="bg-white/5 rounded-lg px-4 py-3 text-sm text-white/50">
                        <span className="text-white/30 uppercase text-xs tracking-wide block mb-1">Notes</span>
                        {b.notes}
                      </div>
                    )}

                    {/* Actions */}
                    {actions.length > 0 && (
                      <div className="flex gap-2 flex-wrap pt-1">
                        {actions.map((action) => {
                          const meta = ACTION_META[action]
                          return (
                            <button
                              key={action}
                              onClick={() => updateStatus(b.id, action)}
                              disabled={updating === b.id}
                              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border transition-colors duration-200 disabled:opacity-50 ${meta.cls}`}
                            >
                              {updating === b.id ? <Loader2 size={14} className="animate-spin" /> : meta.icon}
                              {meta.label}
                            </button>
                          )
                        })}
                        <a
                          href={`https://wa.me/${b.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-green-500/30 text-green-400 hover:bg-green-400/15 transition-colors duration-200"
                        >
                          WhatsApp Customer
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
