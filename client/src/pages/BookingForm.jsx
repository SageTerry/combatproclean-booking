import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, Loader2, Phone, Mail, MapPin, MessageCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'

const MAIN_SERVICES = [
  'Premium Full Service',
  'Full Service (Standard)',
  'Interior Deep Clean',
  'Exterior Wash & Dry',
]

const ADDON_SERVICES = [
  'Engine Bay Wash',
  'Headlight Restoration',
  'Deep Seat Extraction',
  'Ceramic Spray Sealant',
  'Leather Conditioning & Protection',
  'Pet Hair Removal',
  'Ozone Odour Treatment',
  'Interior Fabric Protection',
  'Roof Lining Restoration',
]

const PRICING = {
  'Cape Town': {
    'Premium Full Service':    { sedan: 750,  suv: 850,  bakkie: 950  },
    'Full Service (Standard)': { sedan: 550,  suv: 680,  bakkie: 780  },
    'Interior Deep Clean':     { sedan: 480,  suv: 550,  bakkie: 650  },
    'Exterior Wash & Dry':     { sedan: 300,  suv: 380,  bakkie: 480  },
  },
  'Johannesburg': {
    'Premium Full Service':    { sedan: 850,  suv: 950,  bakkie: 1050 },
    'Full Service (Standard)': { sedan: 650,  suv: 780,  bakkie: 880  },
    'Interior Deep Clean':     { sedan: 530,  suv: 600,  bakkie: 700  },
    'Exterior Wash & Dry':     { sedan: 350,  suv: 430,  bakkie: 530  },
  },
}

const ADDON_PRICES = {
  'Engine Bay Wash': 350,
  'Headlight Restoration': 350,
  'Deep Seat Extraction': 400,
  'Ceramic Spray Sealant': 450,
  'Leather Conditioning & Protection': 300,
  'Pet Hair Removal': 350,
  'Ozone Odour Treatment': 500,
  'Interior Fabric Protection': 300,
  'Roof Lining Restoration': 250,
}

function getPrice(service, vehicle, city) {
  if (!service) return null
  if (ADDON_PRICES[service] !== undefined) return ADDON_PRICES[service]
  if (!vehicle || !city || !PRICING[city]?.[service]) return null
  const vKey = vehicle === 'S.U.V' ? 'suv' : vehicle === 'Bakkie' ? 'bakkie' : 'sedan'
  return PRICING[city][service][vKey]
}

const VEHICLES = ['Sedan', 'S.U.V', 'Hatchback', 'Bakkie']

const CITIES = ['Cape Town', 'Johannesburg']

export default function BookingForm() {
  const navigate = useNavigate()
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    service: '', vehicle: '',
    date: '', city: '', address: '', notes: '',
  })
  const [blockedDates, setBlockedDates] = useState([])
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  // Load blocked dates so we can warn the user
  useEffect(() => {
    supabase
      .from('blocked_dates')
      .select('date, city')
      .then(({ data }) => { if (data) setBlockedDates(data) })
  }, [])

  const isDateBlocked = (dateStr, city) => {
    return blockedDates.some(
      (b) => b.date === dateStr && (b.city === null || b.city === city)
    )
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (isDateBlocked(form.date, form.city)) {
      setError('The selected date is not available for the chosen city. Please pick a different date.')
      return
    }

    setSending(true)

    const { data, error: insertError } = await supabase
      .from('bookings')
      .insert({
        name:    form.name,
        email:   form.email,
        phone:   form.phone,
        service: form.service,
        vehicle: form.vehicle,
        date:    form.date,
        city:    form.city,
        address: form.address,
        notes:   form.notes || null,
      })
      .select('id')
      .single()

    if (insertError) {
      setError('Something went wrong saving your booking. Please try again or contact us directly.')
      setSending(false)
      return
    }

    // Fire-and-forget: trigger notifications via Edge Function
    supabase.functions.invoke('notify', { body: { ...form, id: data.id } }).catch(() => {})

    navigate(`/confirmation/${data.id}`)
  }

  return (
    <div className="min-h-screen bg-[#0f172a] pt-10 pb-20 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <img src="/logo.png" alt="Combat Pro Clean" className="h-16 w-auto mx-auto mb-4 object-contain" />
          <h1 className="font-ops text-3xl md:text-4xl tracking-wider text-white mb-2">
            Combat Pro Clean
          </h1>
          <p className="text-white/50 text-sm">Professional Mobile Vehicle Detailing · Cape Town & Johannesburg</p>
          <div className="mt-6">
            <span className="text-brand-blue text-sm font-semibold tracking-widest uppercase">Book a Service</span>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
              We Come to <span className="text-gradient">You</span>
            </h2>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-10">

          {/* Contact sidebar */}
          <div className="lg:col-span-2 space-y-4">
            {[
              { icon: <Phone size={18} />, label: 'Call Us', text: '061 406 0330', href: 'tel:+27614060330' },
              { icon: <Mail size={18} />, label: 'Email', text: 'info@combatproclean.co.za', href: 'mailto:info@combatproclean.co.za' },
              { icon: <MapPin size={18} />, label: 'Based in', text: '19 Pinetree Ave, Claremont', href: null },
              { icon: <MessageCircle size={18} />, label: 'WhatsApp', text: 'Chat directly', href: 'https://wa.me/27610244139' },
            ].map(({ icon, label, text, href }) => (
              <div key={label} className="card flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-brand-blue/10 text-brand-blue flex items-center justify-center shrink-0">
                  {icon}
                </div>
                <div>
                  <p className="text-white text-sm font-semibold mb-0.5">{label}</p>
                  {href ? (
                    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="text-white/55 text-sm hover:text-brand-blue transition-colors">
                      {text}
                    </a>
                  ) : (
                    <span className="text-white/55 text-sm">{text}</span>
                  )}
                </div>
              </div>
            ))}

            <a
              href="https://wa.me/27610244139"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold py-3.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-green-500/25"
            >
              <MessageCircle size={18} />
              Message on WhatsApp
            </a>

            <div className="card bg-brand-blue/5 border-brand-blue/20">
              <p className="text-xs text-white/50 font-medium mb-2 uppercase tracking-wide">Service Areas</p>
              <div className="flex gap-2 flex-wrap">
                {CITIES.map((c) => (
                  <span key={c} className="bg-brand-blue/20 text-brand-blue text-xs font-semibold px-3 py-1 rounded-full">{c}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Booking form */}
          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="card space-y-5">
              <h3 className="font-display font-bold text-xl text-white">Book a Service</h3>

              {/* Name */}
              <div>
                <label className="label">Full Name *</label>
                <input type="text" name="name" required value={form.name} onChange={handleChange} placeholder="Your name" className="input" />
              </div>

              {/* Email + Phone */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Email Address *</label>
                  <input type="email" name="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" className="input" />
                </div>
                <div>
                  <label className="label">Phone Number *</label>
                  <input type="tel" name="phone" required value={form.phone} onChange={handleChange} placeholder="082 123 4567" className="input" />
                </div>
              </div>

              {/* Service + Vehicle */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Service *</label>
                  <select name="service" required value={form.service} onChange={handleChange} className="select">
                    <option value="">Select service</option>
                    <optgroup label="Main Services">
                      {MAIN_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </optgroup>
                    <optgroup label="Elite Add-Ons">
                      {ADDON_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </optgroup>
                  </select>
                </div>
                <div>
                  <label className="label">Vehicle Type *</label>
                  <select name="vehicle" required value={form.vehicle} onChange={handleChange} className="select">
                    <option value="">Select type</option>
                    {VEHICLES.map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
              </div>

              {/* Price preview */}
              {(() => {
                const price = getPrice(form.service, form.vehicle, form.city)
                if (price === null) return null
                const isAddon = ADDON_PRICES[form.service] !== undefined
                return (
                  <p className="text-brand-blue text-sm font-semibold -mt-1">
                    Estimated price: R{price}
                    {isAddon && (
                      <span className="text-white/40 font-normal ml-1">
                        (flat rate — all vehicle types)
                      </span>
                    )}
                  </p>
                )
              })()}

              {/* Date + City */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Preferred Date *</label>
                  <input
                    type="date" name="date" required value={form.date} onChange={handleChange}
                    min={today}
                    className={`input ${form.date && form.city && isDateBlocked(form.date, form.city) ? 'border-red-500/60' : ''}`}
                  />
                  {form.date && form.city && isDateBlocked(form.date, form.city) && (
                    <p className="text-red-400 text-xs mt-1">This date is unavailable — please choose another.</p>
                  )}
                </div>
                <div>
                  <label className="label">City *</label>
                  <select name="city" required value={form.city} onChange={handleChange} className="select">
                    <option value="">Select city</option>
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="label">Physical Address *</label>
                <input type="text" name="address" required value={form.address} onChange={handleChange} placeholder="Where should we come to?" className="input" />
              </div>

              {/* Notes */}
              <div>
                <label className="label">Notes (Optional)</label>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} placeholder="Any specific requests?" className="input resize-none" />
              </div>

              {error && (
                <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3">{error}</p>
              )}

              <button type="submit" disabled={sending} className="btn-primary w-full justify-center py-4 text-base disabled:opacity-60 disabled:cursor-not-allowed">
                {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                {sending ? 'Submitting...' : 'Submit Booking Request'}
              </button>

              <p className="text-xs text-white/35 text-center">
                You'll receive an email and WhatsApp confirmation after submitting.
              </p>
            </form>
          </div>
        </div>

        <p className="text-center text-white/20 text-xs mt-12">
          Built by{' '}
          <a href="https://zimatik.com" target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:text-sky-400 transition-colors">
            Zimatik Digital Systems
          </a>
        </p>
      </div>
    </div>
  )
}
