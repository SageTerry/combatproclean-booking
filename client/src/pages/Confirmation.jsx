import { useParams, Link } from 'react-router-dom'
import { CheckCircle2, Phone, MessageCircle } from 'lucide-react'

export default function Confirmation() {
  const { id } = useParams()
  const ref = id?.slice(0, 8).toUpperCase()

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full text-center">
        <div className="card py-14 px-8">
          <div className="w-20 h-20 bg-green-500/15 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={44} className="text-green-400" />
          </div>

          <h1 className="font-display text-2xl font-bold text-white mb-2">Booking Received!</h1>
          <p className="text-white/55 mb-6 leading-relaxed">
            Your booking request has been submitted. The team will be in touch to confirm your slot.
          </p>

          {ref && (
            <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 mb-6">
              <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Reference</p>
              <p className="font-mono text-white font-semibold text-lg">{ref}</p>
            </div>
          )}

          <p className="text-white/40 text-sm mb-8">
            A confirmation has been sent to your email and WhatsApp number.
          </p>

          <div className="flex flex-col gap-3">
            <a
              href="https://wa.me/27610244139"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold py-3 rounded-lg transition-all duration-200"
            >
              <MessageCircle size={18} />
              Chat on WhatsApp
            </a>
            <a
              href="tel:+27614060330"
              className="flex items-center justify-center gap-2 btn-ghost py-3"
            >
              <Phone size={18} />
              Call Us
            </a>
            <Link to="/" className="text-white/40 hover:text-white/70 text-sm transition-colors mt-2">
              ← Make another booking
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
