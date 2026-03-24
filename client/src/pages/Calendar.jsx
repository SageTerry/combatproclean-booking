import { useEffect, useState, useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin  from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { X, Loader2, Ban, CheckCircle2, Check, Phone, Mail, MapPin } from 'lucide-react'
import { supabase } from '../lib/supabase'

const STATUS_COLOR = {
  pending:   '#f59e0b',
  confirmed: '#046BD2',
  completed: '#22c55e',
  cancelled: '#ef4444',
}

export default function Calendar() {
  const [bookings, setBookings]       = useState([])
  const [blocked, setBlocked]         = useState([])
  const [selected, setSelected]       = useState(null)   // booking detail modal
  const [blockModal, setBlockModal]   = useState(null)   // { date } for blocking
  const [blockReason, setBlockReason] = useState('')
  const [blockCity, setBlockCity]     = useState('')
  const [saving, setSaving]           = useState(false)
  const [updating, setUpdating]       = useState(false)
  const calRef = useRef(null)

  const load = async () => {
    const [{ data: bk }, { data: bl }] = await Promise.all([
      supabase.from('bookings').select('*').neq('status', 'cancelled'),
      supabase.from('blocked_dates').select('*'),
    ])
    if (bk) setBookings(bk)
    if (bl) setBlocked(bl)
  }

  useEffect(() => { load() }, [])

  // Build FullCalendar events
  const events = [
    ...bookings.map((b) => ({
      id:              b.id,
      title:           `${b.name} — ${b.service}`,
      date:            b.date,
      backgroundColor: STATUS_COLOR[b.status] || '#046BD2',
      borderColor:     STATUS_COLOR[b.status] || '#046BD2',
      extendedProps:   b,
    })),
    ...blocked.map((bl) => ({
      id:              `blocked-${bl.id}`,
      title:           `⛔ Blocked${bl.city ? ` (${bl.city})` : ''}${bl.reason ? ` — ${bl.reason}` : ''}`,
      date:            bl.date,
      backgroundColor: '#374151',
      borderColor:     '#4b5563',
      textColor:       '#9ca3af',
      extendedProps:   { _blocked: true, blockedId: bl.id },
    })),
  ]

  const handleEventClick = ({ event }) => {
    if (event.extendedProps._blocked) return
    setSelected(event.extendedProps)
  }

  const handleDateClick = ({ dateStr }) => {
    setBlockModal({ date: dateStr })
    setBlockReason('')
    setBlockCity('')
  }

  const handleBlockSave = async () => {
    setSaving(true)
    await supabase.from('blocked_dates').insert({
      date:   blockModal.date,
      city:   blockCity || null,
      reason: blockReason || null,
    })
    setBlockModal(null)
    setSaving(false)
    load()
  }

  const handleUnblock = async (blockedId) => {
    await supabase.from('blocked_dates').delete().eq('id', blockedId)
    load()
  }

  const updateStatus = async (id, status) => {
    setUpdating(true)
    await supabase.from('bookings').update({ status }).eq('id', id)
    setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status } : b))
    setSelected((prev) => ({ ...prev, status }))
    setUpdating(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Calendar</h1>
          <p className="text-white/40 text-sm mt-1">Click a date to block it · Click a booking to manage it</p>
        </div>

        {/* Legend */}
        <div className="flex gap-3 flex-wrap text-xs">
          {Object.entries(STATUS_COLOR).map(([status, color]) => (
            <span key={status} className="flex items-center gap-1.5 text-white/50 capitalize">
              <span className="w-3 h-3 rounded-full" style={{ background: color }} />
              {status}
            </span>
          ))}
          <span className="flex items-center gap-1.5 text-white/50">
            <span className="w-3 h-3 rounded-full bg-[#374151]" />
            blocked
          </span>
        </div>
      </div>

      {/* Calendar */}
      <div className="card p-4 [&_.fc]:text-white/80 [&_.fc-toolbar-title]:text-white [&_.fc-toolbar-title]:font-display [&_.fc-button]:bg-brand-blue [&_.fc-button]:border-brand-blue [&_.fc-button:hover]:bg-brand-blueDark [&_.fc-button-active]:bg-brand-blueDark [&_.fc-day-today_.fc-daygrid-day-frame]:bg-brand-blue/10 [&_.fc-daygrid-day-number]:text-white/50 [&_.fc-col-header-cell-cushion]:text-white/40 [&_.fc-event]:cursor-pointer [&_.fc-event]:rounded-md">
        <FullCalendar
          ref={calRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left:   'prev,next today',
            center: 'title',
            right:  'dayGridMonth,timeGridWeek',
          }}
          events={events}
          eventClick={handleEventClick}
          dateClick={handleDateClick}
          height="auto"
        />
      </div>

      {/* Booking detail modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4" onClick={() => setSelected(null)}>
          <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-white">Booking Detail</h3>
              <button onClick={() => setSelected(null)} className="text-white/40 hover:text-white transition-colors"><X size={20} /></button>
            </div>

            <div className="space-y-3 text-sm mb-5">
              <div className="flex justify-between"><span className="text-white/40">Name</span><span className="text-white font-medium">{selected.name}</span></div>
              <div className="flex justify-between"><span className="text-white/40">Service</span><span className="text-white">{selected.service}</span></div>
              <div className="flex justify-between"><span className="text-white/40">Vehicle</span><span className="text-white">{selected.vehicle}</span></div>
              <div className="flex justify-between"><span className="text-white/40">Date</span><span className="text-white">{selected.date}</span></div>
              <div className="flex justify-between"><span className="text-white/40">City</span><span className="text-white">{selected.city}</span></div>
              <div className="flex items-start gap-2"><MapPin size={14} className="text-brand-blue mt-0.5 shrink-0" /><span className="text-white/60">{selected.address}</span></div>
              <div className="flex items-center gap-2"><Mail size={14} className="text-brand-blue shrink-0" /><span className="text-white/60">{selected.email}</span></div>
              <div className="flex items-center gap-2"><Phone size={14} className="text-brand-blue shrink-0" /><span className="text-white/60">{selected.phone}</span></div>
              {selected.notes && (
                <div className="bg-white/5 rounded-lg p-3 text-white/50">{selected.notes}</div>
              )}
              <div className="flex justify-between pt-1">
                <span className="text-white/40">Status</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                  { pending: 'badge-pending', confirmed: 'badge-confirmed', completed: 'badge-completed', cancelled: 'badge-cancelled' }[selected.status]
                }`}>{selected.status}</span>
              </div>
            </div>

            {/* Status actions */}
            <div className="flex gap-2 flex-wrap">
              {selected.status === 'pending' && (
                <button onClick={() => updateStatus(selected.id, 'confirmed')} disabled={updating} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-brand-blue/30 text-brand-blue hover:bg-brand-blue/15 transition-colors disabled:opacity-50">
                  {updating ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Confirm
                </button>
              )}
              {selected.status === 'confirmed' && (
                <button onClick={() => updateStatus(selected.id, 'completed')} disabled={updating} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-green-500/30 text-green-400 hover:bg-green-400/15 transition-colors disabled:opacity-50">
                  {updating ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />} Complete
                </button>
              )}
              {['pending', 'confirmed'].includes(selected.status) && (
                <button onClick={() => updateStatus(selected.id, 'cancelled')} disabled={updating} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-red-400/30 text-red-400 hover:bg-red-400/15 transition-colors disabled:opacity-50">
                  {updating ? <Loader2 size={14} className="animate-spin" /> : <Ban size={14} />} Cancel
                </button>
              )}
              <a href={`https://wa.me/${selected.phone?.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-green-500/30 text-green-400 hover:bg-green-400/15 transition-colors">
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Block date modal */}
      {blockModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4" onClick={() => setBlockModal(null)}>
          <div className="card w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-white">Block Date</h3>
              <button onClick={() => setBlockModal(null)} className="text-white/40 hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <p className="text-white/50 text-sm mb-4">Blocking <span className="text-white font-medium">{blockModal.date}</span> will disable this date on the public booking form.</p>

            <div className="space-y-4">
              <div>
                <label className="label">City (leave blank for all cities)</label>
                <select value={blockCity} onChange={(e) => setBlockCity(e.target.value)} className="select">
                  <option value="">All cities</option>
                  <option value="Cape Town">Cape Town only</option>
                  <option value="Johannesburg">Johannesburg only</option>
                </select>
              </div>
              <div>
                <label className="label">Reason (optional)</label>
                <input type="text" value={blockReason} onChange={(e) => setBlockReason(e.target.value)} placeholder="e.g. Public holiday" className="input" />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button onClick={handleBlockSave} disabled={saving} className="btn-primary flex-1 justify-center">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Ban size={16} />}
                Block Date
              </button>
              <button onClick={() => setBlockModal(null)} className="btn-ghost">Cancel</button>
            </div>

            {/* List existing blocks for this date */}
            {blocked.filter((b) => b.date === blockModal.date).map((b) => (
              <div key={b.id} className="mt-3 flex items-center justify-between text-xs text-white/40 bg-white/5 rounded-lg px-3 py-2">
                <span>{b.city || 'All cities'}{b.reason ? ` — ${b.reason}` : ''}</span>
                <button onClick={() => handleUnblock(b.id)} className="text-red-400 hover:text-red-300 ml-2">Remove</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
