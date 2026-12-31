export type PaymentProvider =
  | 'mtn_momo'
  | 'airtel_money'
  | 'bank_card'
  | 'bank_transfer'
  | 'cash_on_delivery'

export interface ProviderPaymentInput {
  provider: PaymentProvider
  amount: number
  currency?: string
  phone?: string
  externalId: string
  callbackUrl?: string
}

export interface ProviderPaymentResult {
  provider_reference: string
  status: 'pending' | 'completed' | 'failed'
  provider: PaymentProvider
}

function requiredEnv(names: string[]): string {
  const missing = names.filter((name) => !process.env[name])
  if (missing.length > 0) {
    throw new Error(`Payment provider credentials missing: ${missing.join(', ')}`)
  }
  return names.map((name) => process.env[name] as string).join(':')
}

export async function initiateProviderPayment(
  input: ProviderPaymentInput
): Promise<ProviderPaymentResult> {
  if (process.env.PAYMENT_PROVIDER_MODE === 'mock') {
    return {
      provider_reference: `MOCK-${crypto.randomUUID()}`,
      status: 'pending',
      provider: input.provider,
    }
  }

  if (input.provider === 'bank_transfer') {
    return {
      provider_reference: `BANK-${crypto.randomUUID()}`,
      status: 'pending',
      provider: input.provider,
    }
  }

  if (input.provider === 'cash_on_delivery') {
    return {
      provider_reference: `COD-${crypto.randomUUID()}`,
      status: 'pending',
      provider: input.provider,
    }
  }

  if (input.provider === 'mtn_momo') {
    requiredEnv([
      'MTN_MOMO_SUBSCRIPTION_KEY',
      'MTN_MOMO_USER_ID',
      'MTN_MOMO_API_KEY',
      'MTN_MOMO_TARGET_ENVIRONMENT',
    ])
    const baseUrl = process.env.MTN_MOMO_BASE_URL || 'https://sandbox.momodeveloper.mtn.com'
    const tokenRes = await fetch(`${baseUrl}/collection/token/`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${process.env.MTN_MOMO_USER_ID}:${process.env.MTN_MOMO_API_KEY}`).toString('base64')}`,
        'Ocp-Apim-Subscription-Key': process.env.MTN_MOMO_SUBSCRIPTION_KEY as string,
      },
    })
    if (!tokenRes.ok) throw new Error(`MTN MoMo token request failed (${tokenRes.status})`)
    const token = await tokenRes.json() as { access_token?: string }
    if (!token.access_token) throw new Error('MTN MoMo token response missing access_token')
    const reference = crypto.randomUUID()
    const payRes = await fetch(`${baseUrl}/collection/v1_0/requesttopay`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token.access_token}`,
        'X-Reference-Id': reference,
        'X-Target-Environment': process.env.MTN_MOMO_TARGET_ENVIRONMENT as string,
        'Ocp-Apim-Subscription-Key': process.env.MTN_MOMO_SUBSCRIPTION_KEY as string,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: String(input.amount),
        currency: input.currency || 'UGX',
        externalId: input.externalId,
        payer: { partyIdType: 'MSISDN', partyId: input.phone },
        payerMessage: 'FieldSignal 360 order payment',
        payeeNote: 'FieldSignal 360',
      }),
    })
    if (!payRes.ok) throw new Error(`MTN MoMo request-to-pay failed (${payRes.status})`)
    return { provider_reference: reference, status: 'pending', provider: input.provider }
  }

  if (input.provider === 'airtel_money') {
    requiredEnv(['AIRTEL_MONEY_CLIENT_ID', 'AIRTEL_MONEY_CLIENT_SECRET'])
    const authUrl = process.env.AIRTEL_MONEY_AUTH_URL || 'https://openapi.airtel.africa/auth/oauth2/token'
    const authRes = await fetch(authUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.AIRTEL_MONEY_CLIENT_ID,
        client_secret: process.env.AIRTEL_MONEY_CLIENT_SECRET,
        grant_type: 'client_credentials',
      }),
    })
    if (!authRes.ok) throw new Error(`Airtel Money auth failed (${authRes.status})`)
    const auth = await authRes.json() as { access_token?: string }
    if (!auth.access_token) throw new Error('Airtel Money auth response missing access_token')
    const paymentUrl = process.env.AIRTEL_MONEY_PAYMENT_URL
    if (!paymentUrl) throw new Error('AIRTEL_MONEY_PAYMENT_URL is required')
    const payRes = await fetch(paymentUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${auth.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        reference: input.externalId,
        amount: { value: String(input.amount), currency: input.currency || 'UGX' },
        subscriber: { country: 'UG', currency: input.currency || 'UGX', msisdn: input.phone },
      }),
    })
    if (!payRes.ok) throw new Error(`Airtel Money payment failed (${payRes.status})`)
    const pay = await payRes.json() as { transaction?: { id?: string }; data?: { transaction?: { id?: string } } }
    return {
      provider_reference: pay.transaction?.id || pay.data?.transaction?.id || crypto.randomUUID(),
      status: 'pending',
      provider: input.provider,
    }
  }

  requiredEnv(['BANK_CARD_PAYMENT_URL', 'BANK_CARD_API_KEY'])
  const bankRes = await fetch(process.env.BANK_CARD_PAYMENT_URL as string, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.BANK_CARD_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: input.amount,
      currency: input.currency || 'UGX',
      external_id: input.externalId,
      callback_url: input.callbackUrl,
    }),
  })
  if (!bankRes.ok) throw new Error(`Bank/card payment failed (${bankRes.status})`)
  const bank = await bankRes.json() as { id?: string; reference?: string }
  if (!bank.id && !bank.reference) throw new Error('Bank/card response missing payment reference')
  return {
    provider_reference: bank.id || bank.reference as string,
    status: 'pending',
    provider: input.provider,
  }
}
