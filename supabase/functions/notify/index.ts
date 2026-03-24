// Supabase Edge Function — notify
// Sends email (via Resend) and WhatsApp (via Meta Cloud API) to both customer and admin.
//
// Required secrets (set via: supabase secrets set KEY=value):
//   RESEND_API_KEY       — from resend.com dashboard
//   ADMIN_EMAIL          — e.g. info@combatproclean.co.za
//   WHATSAPP_TOKEN       — Meta Cloud API permanent access token
//   WHATSAPP_PHONE_ID    — Meta Cloud API Phone Number ID
//   ADMIN_WHATSAPP       — Admin WhatsApp number in international format, no +  (e.g. 27610244139)

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'

const RESEND_URL    = 'https://api.resend.com/emails'
const WA_BASE       = 'https://graph.facebook.com/v19.0'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const booking = await req.json()

    const RESEND_API_KEY    = Deno.env.get('RESEND_API_KEY')    ?? ''
    const ADMIN_EMAIL       = Deno.env.get('ADMIN_EMAIL')       ?? ''
    const WHATSAPP_TOKEN    = Deno.env.get('WHATSAPP_TOKEN')    ?? ''
    const WHATSAPP_PHONE_ID = Deno.env.get('WHATSAPP_PHONE_ID') ?? ''
    const ADMIN_WHATSAPP    = Deno.env.get('ADMIN_WHATSAPP')    ?? ''

    const bookingHtml = `
      <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:14px;">
        <tr><td style="padding:6px 12px;color:#6b7280">Name</td>    <td style="padding:6px 12px;font-weight:600">${booking.name}</td></tr>
        <tr><td style="padding:6px 12px;color:#6b7280">Service</td> <td style="padding:6px 12px">${booking.service}</td></tr>
        <tr><td style="padding:6px 12px;color:#6b7280">Vehicle</td> <td style="padding:6px 12px">${booking.vehicle}</td></tr>
        <tr><td style="padding:6px 12px;color:#6b7280">Date</td>    <td style="padding:6px 12px">${booking.date}</td></tr>
        <tr><td style="padding:6px 12px;color:#6b7280">City</td>    <td style="padding:6px 12px">${booking.city}</td></tr>
        <tr><td style="padding:6px 12px;color:#6b7280">Address</td> <td style="padding:6px 12px">${booking.address}</td></tr>
        <tr><td style="padding:6px 12px;color:#6b7280">Phone</td>   <td style="padding:6px 12px">${booking.phone}</td></tr>
        <tr><td style="padding:6px 12px;color:#6b7280">Notes</td>   <td style="padding:6px 12px">${booking.notes || 'None'}</td></tr>
      </table>
    `

    // ── 1. Customer confirmation email ─────────────────────────────────────────
    const customerEmailBody = {
      from:    'Combat Pro Clean <noreply@combatproclean.co.za>',
      to:      [booking.email],
      subject: `Booking Received — ${booking.service} on ${booking.date}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#1e293b">
          <div style="background:#046BD2;padding:24px 32px;border-radius:12px 12px 0 0">
            <h1 style="color:#fff;margin:0;font-size:22px">Booking Received!</h1>
          </div>
          <div style="background:#f8fafc;padding:28px 32px;border-radius:0 0 12px 12px">
            <p>Hi <strong>${booking.name}</strong>,</p>
            <p>We've received your booking request. The team will be in touch shortly to confirm your slot.</p>
            <h3 style="margin-bottom:8px;color:#046BD2">Booking Details</h3>
            ${bookingHtml}
            <p style="margin-top:24px">Questions? WhatsApp us at <a href="https://wa.me/27610244139" style="color:#046BD2">061 024 4139</a> or call <a href="tel:+27614060330" style="color:#046BD2">061 406 0330</a>.</p>
            <p style="color:#94a3b8;font-size:12px;margin-top:24px">Combat Pro Clean · 19 Pinetree Avenue, Claremont · Cape Town & Johannesburg</p>
          </div>
        </div>
      `,
    }

    // ── 2. Admin notification email ────────────────────────────────────────────
    const adminEmailBody = {
      from:    'Combat Pro Clean Bookings <noreply@combatproclean.co.za>',
      to:      [ADMIN_EMAIL],
      subject: `New Booking — ${booking.name} · ${booking.service} · ${booking.city}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
          <h2 style="color:#046BD2">New Booking Request</h2>
          ${bookingHtml}
          <p style="margin-top:16px">
            <a href="https://wa.me/${booking.phone.replace(/\D/g,'')}" style="background:#25D366;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:600">WhatsApp Customer</a>
          </p>
        </div>
      `,
    }

    // ── 3. WhatsApp message text ────────────────────────────────────────────────
    const customerWaText = `Hi ${booking.name}! 👋\n\nYour Combat Pro Clean booking has been received!\n\n📋 *${booking.service}*\n🚗 ${booking.vehicle}\n📅 ${booking.date}\n📍 ${booking.city} — ${booking.address}\n\nWe'll confirm your slot shortly. Questions? Just reply here.\n\n— Combat Pro Clean Team`
    const adminWaText    = `🔔 *New Booking*\n\nName: ${booking.name}\nService: ${booking.service}\nVehicle: ${booking.vehicle}\nDate: ${booking.date}\nCity: ${booking.city}\nPhone: ${booking.phone}\nAddress: ${booking.address}\nNotes: ${booking.notes || 'None'}`

    // ── Send everything in parallel ────────────────────────────────────────────
    const results = await Promise.allSettled([
      // Customer email
      fetch(RESEND_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(customerEmailBody),
      }),
      // Admin email
      fetch(RESEND_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(adminEmailBody),
      }),
      // Customer WhatsApp
      ...(WHATSAPP_TOKEN && WHATSAPP_PHONE_ID ? [
        fetch(`${WA_BASE}/${WHATSAPP_PHONE_ID}/messages`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: booking.phone.replace(/\D/g, '').replace(/^0/, '27'),
            type: 'text',
            text: { body: customerWaText },
          }),
        }),
        // Admin WhatsApp
        fetch(`${WA_BASE}/${WHATSAPP_PHONE_ID}/messages`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: ADMIN_WHATSAPP,
            type: 'text',
            text: { body: adminWaText },
          }),
        }),
      ] : []),
    ])

    const summary = results.map((r, i) => ({
      task: ['customer_email', 'admin_email', 'customer_wa', 'admin_wa'][i],
      status: r.status,
    }))

    return new Response(JSON.stringify({ ok: true, summary }), {
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  }
})
