import QRCode from 'qrcode'
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin'
import { getCurrentAccount } from '@/lib/server/current-account'

function escapeXml(value) {
  return (
    String(value || '')
      // Characters that are not allowed in XML would make the whole pass unreadable
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&apos;')
      .replace(/\s+/g, ' ')
  )
}

const TEXT_WIDTH = 610

/** Shrinks, then shortens, one line of text so it never reaches the QR code. */
function fitText(value, size, minSize) {
  const text = String(value || '').trim()
  const widthAt = (fontSize, length) => length * fontSize * 0.58
  const fitted = Math.max(
    minSize,
    Math.min(size, Math.floor(TEXT_WIDTH / (text.length * 0.58 || 1))),
  )
  const maxLength = Math.floor(TEXT_WIDTH / (fitted * 0.58))
  const shown =
    widthAt(fitted, text.length) > TEXT_WIDTH ? `${text.slice(0, maxLength - 1)}…` : text
  return { size: fitted, text: escapeXml(shown) }
}

export async function GET() {
  const account = await getCurrentAccount()
  if (!account) {
    return Response.json({ error: 'Sign in to download your entry pass.' }, { status: 401 })
  }
  if (account.profile?.role !== 'user') {
    return Response.json(
      { error: 'An attendee account is required to download this pass.' },
      { status: 403 },
    )
  }

  const admin = createSupabaseAdminClient()
  const { data: registration, error } = await admin
    .from('attendee_registrations')
    .select('admit_card_token, status, created_at')
    .eq('user_id', account.user.id)
    .maybeSingle()

  if (error) {
    console.error('Entry pass lookup failed:', error.message)
    if (error.code === '42P01' || error.code === 'PGRST205') {
      return Response.json(
        { error: 'The attendee-registration migration is missing. Contact the event organizer.' },
        { status: 503 },
      )
    }
    return Response.json({ error: 'Could not load your entry pass.' }, { status: 503 })
  }
  if (!registration) {
    return Response.json({ error: 'Your entry pass has not been created yet.' }, { status: 404 })
  }
  if (registration.status !== 'confirmed') {
    return Response.json({ error: 'This entry pass is no longer active.' }, { status: 403 })
  }

  let qrSvg
  try {
    qrSvg = await QRCode.toString(registration.admit_card_token, {
      type: 'svg',
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 240,
      color: { dark: '#09090e', light: '#ffffff' },
    })
  } catch (qrError) {
    console.error('Entry pass QR generation failed:', qrError)
    return Response.json({ error: 'Could not generate your entry pass.' }, { status: 503 })
  }

  const viewBox = qrSvg.match(/viewBox="([^"]+)"/)?.[1]
  const qrContents = qrSvg.replace(/^<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  if (!viewBox || !qrContents) {
    console.error('Entry pass QR generation returned invalid SVG.')
    return Response.json({ error: 'Could not generate your entry pass.' }, { status: 503 })
  }

  const passId = `VX-${new Date(registration.created_at).getFullYear()}-${registration.admit_card_token.slice(0, 8).toUpperCase()}`
  const fullName = fitText(account.profile.full_name, 32, 20)
  const college = fitText(account.profile.college, 23, 15)
  const phone = escapeXml(account.profile.phone)
  const qrViewBox = escapeXml(viewBox)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600" viewBox="0 0 1000 600">
  <rect width="1000" height="600" fill="#08080c"/>
  <rect x="18" y="18" width="964" height="564" rx="12" fill="none" stroke="#ff1e2d" stroke-width="3"/>
  <text x="64" y="96" fill="#ff5965" font-family="Arial,sans-serif" font-size="24" font-weight="700" letter-spacing="4">E-CELL • KIIC</text>
  <text x="64" y="164" fill="#ffffff" font-family="Arial,sans-serif" font-size="42" font-weight="900">VENTURE X ENTRY PASS</text>
  <text x="64" y="232" fill="#ff7a85" font-family="Arial,sans-serif" font-size="30" font-weight="700">${escapeXml(passId)}</text>
  <text x="64" y="322" fill="#ffffff" font-family="Arial,sans-serif" font-size="${fullName.size}" font-weight="700">${fullName.text}</text>
  <text x="64" y="376" fill="#c4c4cc" font-family="Arial,sans-serif" font-size="${college.size}">${college.text}</text>
  <text x="64" y="424" fill="#c4c4cc" font-family="Arial,sans-serif" font-size="21">${phone}</text>
  <text x="64" y="520" fill="#8f8f99" font-family="Arial,sans-serif" font-size="17">Present this pass at the event entrance.</text>
  <svg xmlns="http://www.w3.org/2000/svg" x="710" y="220" width="220" height="220" viewBox="${qrViewBox}">${qrContents}</svg>
  <text x="820" y="470" fill="#c4c4cc" font-family="Arial,sans-serif" font-size="16" text-anchor="middle">SCAN AT THE ENTRY DESK</text>
</svg>`

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Content-Disposition': 'attachment; filename="venturex-entry-pass.svg"',
      'Cache-Control': 'private, no-store',
    },
  })
}
