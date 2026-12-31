import { NextResponse } from 'next/server'
import { MARKETPLACE_PRODUCTS, CROP_CATEGORIES_META } from '@/lib/mock-data'

interface Forecast {
  crop: string
  category: string
  hub: string
  latest_month: string
  latest_price_ugx: number
  moving_avg_3m_ugx: number
  next_month_forecast_ugx: number
  mom_change_pct: number
  demand_signal: string
}

async function fetchForecasts(): Promise<Forecast[]> {
  const baseUrl = (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8001').replace(/\/$/, '')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 1200)
  try {
    const res = await fetch(`${baseUrl}/forecasts`, { signal: controller.signal })
    if (!res.ok) throw new Error(`Forecast service returned ${res.status}`)
    const json = await res.json()
    return Array.isArray(json?.forecasts) ? json.forecasts : []
  } catch (error) {
    console.warn('[assistant] Forecast service unavailable; using local catalog fallback.', error)
    return []
  } finally {
    clearTimeout(timer)
  }
}

function buildMarketContext(forecasts: Forecast[]): string {
  const listingsSummary = MARKETPLACE_PRODUCTS.map(
    (p) =>
      `- ${p.title} (${p.category}): UGX ${p.price_per_unit.toLocaleString()}/${p.unit}, ` +
      `${p.available_quantity} ${p.unit} in ${p.district} by ${p.farmer_name} ` +
      `[${p.product_form || 'Fresh'}, ${p.farming_method || 'Conventional'}${p.is_method_verified ? ' Verified' : ''}]`
  ).join('\n')

  const categoriesSummary = CROP_CATEGORIES_META.map(
    (c) => `- ${c.name} (${c.priority}): ${c.crops.join(', ')} — ${c.marketSegment}`
  ).join('\n')
  const forecastSummary = forecasts.length > 0
    ? forecasts.map((f) =>
        `- ${f.crop} (${f.hub}): latest UGX ${f.latest_price_ugx.toLocaleString()}/kg, ` +
        `3-month average UGX ${f.moving_avg_3m_ugx.toLocaleString()}, ` +
        `next-month forecast UGX ${f.next_month_forecast_ugx.toLocaleString()}, ` +
        `${f.mom_change_pct}% month-on-month, demand ${f.demand_signal}`
      ).join('\n')
    : '- Forecast service unavailable; use grounded catalog values only.'

  return `You are FieldSignal 360 AI Agricultural Assistant for Eastern Uganda.
Give concise, practical advice grounded in this live catalog:

Categories:
${categoriesSummary}

Active Listings:
${listingsSummary}

UGX Forecast Signals:
${forecastSummary}

Keep answers practical, under 120 words, and always mention UGX prices or Eastern Uganda hubs where relevant.`
}

function buildLocalFallback(
  query: string,
  forecasts: Forecast[]
): { content: string; insights: string[] } {
  const q = query.toLowerCase()
  const forecast = forecasts.find((item) => q.includes(item.crop.toLowerCase()))
  if (forecast) {
    const direction = forecast.next_month_forecast_ugx >= forecast.latest_price_ugx
      ? 'up'
      : 'down'
    return {
      content:
        `${forecast.crop} in ${forecast.hub} is latest at UGX ${forecast.latest_price_ugx.toLocaleString()}/kg. ` +
        `The 3-month moving average is UGX ${forecast.moving_avg_3m_ugx.toLocaleString()}, with a next-month ` +
        `forecast of UGX ${forecast.next_month_forecast_ugx.toLocaleString()}/kg (${direction}) and ` +
        `${forecast.demand_signal.toLowerCase()} demand.`,
      insights: [
        `${forecast.crop}: ${forecast.mom_change_pct}% month-on-month`,
        `Forecast hub: ${forecast.hub} • Latest month: ${forecast.latest_month}`,
      ],
    }
  }

  if (q.includes('forecast') || q.includes('next month') || q.includes('price outlook')) {
    const top = [...forecasts]
      .sort((a, b) => b.next_month_forecast_ugx - a.next_month_forecast_ugx)
      .slice(0, 3)
    if (top.length > 0) {
      return {
        content:
          `Next-month UGX outlook: ${top.map((item) =>
            `${item.crop} ${item.next_month_forecast_ugx.toLocaleString()}/kg (${item.demand_signal.toLowerCase()} demand)`
          ).join('; ')}.`,
        insights: top.map((item) =>
          `${item.crop} (${item.hub}): latest UGX ${item.latest_price_ugx.toLocaleString()} → forecast UGX ${item.next_month_forecast_ugx.toLocaleString()}`
        ),
      }
    }
  }

  if (q.includes('coffee')) {
    return {
      content:
        'Bugisu Arabica parchment coffee from Kapchorwa and Mbale is leading cash-crop demand (+15%). Clean washing and proper drying protect AA export grades.',
      insights: [
        'Arabica Coffee (Kapchorwa): UGX 9,500/kg — Verified Organic',
        'Top hubs: Kapchorwa, Mbale, Sironko, Bududa',
      ],
    }
  }
  if (q.includes('groundnut') || q.includes('gnut') || q.includes('soroti')) {
    return {
      content:
        'Soroti Teso red groundnuts are trading strongly (+10%) for both retail food markets and edible-oil processors. Shelled, sorted lots fetch the best price.',
      insights: [
        'Groundnuts (Soroti): UGX 3,800/kg — Verified Organic',
        'Oranges (Soroti): UGX 1,600/kg — Fresh bulk lots available',
      ],
    }
  }
  if (q.includes('rice') || q.includes('bugiri')) {
    return {
      content:
        'Super aromatic milled rice from Bugiri is in strong demand for wholesale traders. Stone-free milling and dry 50 kg bags help unlock premium pricing.',
      insights: [
        'Rice (Bugiri): UGX 3,200/kg — Processed, Verified',
        'Active stock: 950 kg ready for bulk dispatch',
      ],
    }
  }
  if (q.includes('tomato') || q.includes('blight')) {
    return {
      content:
        'For healthy tomatoes in humid Eastern Uganda conditions, space plants 45–60 cm apart for airflow and water early in the morning at the root zone to cut fungal blight risk.',
      insights: [
        'Tomatoes (Sironko): UGX 1,500/kg — Verified Organic',
        'Onions & Pepper Mix (Busia): UGX 2,600/kg',
      ],
    }
  }
  if (q.includes('bean')) {
    return {
      content:
        'Beans remain in high demand across Mbale and Kampala for institutional and wholesale restocking. Clean sorting and dry storage protect your margin.',
      insights: [
        'Beans (Mbale): UGX 1,800/kg — Verified Organic (+6%)',
        'Active stock: 800 kg available for wholesale orders',
      ],
    }
  }
  if (q.includes('maize') || q.includes('jinja') || q.includes('sell')) {
    return {
      content:
        'Maize prices across Jinja, Iganga, and Kampala have risen steadily (+8%). Holding dry grain below 13% moisture helps avoid spoilage and capture peak wholesale prices.',
      insights: [
        'Maize (Jinja): UGX 1,200/kg farm-gate | Kampala: UGX 1,450/kg',
        'Available volume: 1,200 kg ready in Jinja',
      ],
    }
  }
  if (q.includes('cassava') || q.includes('iganga') || q.includes('tororo')) {
    return {
      content:
        'Cassava performs strongly in both fresh markets and flour processing. Adding value through stone-milled flour in Tororo more than doubles price per kg vs. raw tubers.',
      insights: [
        'Fresh Cassava (Iganga): UGX 1,000/kg',
        'Cassava Flour (Tororo): UGX 2,100/kg — Processed',
      ],
    }
  }
  return {
    content:
      'Based on live FieldSignal 360 Eastern Uganda data, Maize (Jinja), Beans (Mbale), Groundnuts (Soroti), and Arabica Coffee (Kapchorwa) show the strongest buyer demand this season.',
    insights: [
      'Cereals & Legumes: Maize UGX 1,200/kg • Beans UGX 1,800/kg',
      'High-value picks: Groundnuts UGX 3,800/kg • Coffee UGX 9,500/kg',
    ],
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const query = String(body?.query || '').trim()
    if (!query) {
      return NextResponse.json({ success: false, error: 'Query is required' }, { status: 400 })
    }

    const forecasts = await fetchForecasts()
    const systemPrompt = buildMarketContext(forecasts)
    const geminiKey = process.env.GOOGLE_AI_API_KEY
    const openaiKey = process.env.OPENAI_API_KEY

    // 1. Try Google AI (Gemini) if configured
    if (geminiKey) {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${systemPrompt}\n\nUser question: ${query}` }] }],
            }),
          }
        )
        if (res.ok) {
          const data = await res.json()
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
          if (text) {
            return NextResponse.json({
              success: true,
              provider: 'Gemini AI',
              data: { content: text.trim(), insights: [] },
            })
          }
        }
      } catch {
        // fall through to next provider or local grounded fallback
      }
    }

    // 2. Try OpenAI API if configured
    if (openaiKey) {
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: query },
            ],
            max_tokens: 240,
          }),
        })
        if (res.ok) {
          const data = await res.json()
          const text = data?.choices?.[0]?.message?.content
          if (text) {
            return NextResponse.json({
              success: true,
              provider: 'OpenAI',
              data: { content: text.trim(), insights: [] },
            })
          }
        }
      } catch {
        // fall through to local grounded fallback
      }
    }

    // 3. Always-available grounded fallback using live mock catalog data
    return NextResponse.json({
      success: true,
      provider: 'Local Market Data',
      data: buildLocalFallback(query, forecasts),
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
