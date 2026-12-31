import jwt from 'jsonwebtoken'

export interface VerificationPayload {
  userId: number
  email: string
  purpose: 'email_verification'
}

function secret(): string {
  const value = process.env.JWT_SECRET
  if (value) return value
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET is required in production')
  return 'development-only-secret-change-before-production'
}

export function createEmailVerificationToken(payload: Omit<VerificationPayload, 'purpose'>): string {
  return jwt.sign({ ...payload, purpose: 'email_verification' }, secret(), { expiresIn: '24h' })
}

export function verifyEmailVerificationToken(token: string): VerificationPayload | null {
  try {
    const payload = jwt.verify(token, secret()) as VerificationPayload
    return payload.purpose === 'email_verification' ? payload : null
  } catch {
    return null
  }
}

export async function sendVerificationEmail(
  email: string,
  verificationUrl: string
): Promise<{ sent: boolean; reason?: string }> {
  const url = process.env.EMAIL_API_URL
  const key = process.env.EMAIL_API_KEY
  if (!url || !key) {
    return { sent: false, reason: 'EMAIL_API_URL and EMAIL_API_KEY are not configured' }
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      to: email,
      subject: 'Verify your FieldSignal 360 email',
      template: 'email_verification',
      data: { verification_url: verificationUrl },
    }),
  })
  if (!res.ok) throw new Error(`Email API failed (${res.status})`)
  return { sent: true }
}
