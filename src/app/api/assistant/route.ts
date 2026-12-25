import { NextResponse } from 'next/server'
import { MARKETPLACE_PRODUCTS, CROP_CATEGORIES_META } from '@/lib/mock-data'

function buildMarketContext(): string {
  const listingsSummary = MARKETPLACE_PRODUCTS.map(
    (p) =>
      `- ${p.title} (${p.category}): UGX ${p.price_per_unit.toLocaleString()}/${p.unit}, ` +
      `${p.available_quantity} ${p.unit} in ${p.district} by ${p.farmer_name} ` +
      `[${p.product_form || 'Fresh'}, ${p.farming_method || 'Conventional'}${p.is_method_verified ? ' Verified' : ''}]`
  ).join('\n')

  const categoriesSummary = CROP_CATEGORIES_META.map(
    (c) => `- ${c.name} (${c.priority}): ${c.crops.join(', ')} — ${c.marketSegment}`
  ).join('\n')

  return `You are FieldSignal 360 AI Agricultural Assistant for Eastern Uganda.
Give concise, practical advice grounded in this live catalog:

Categories:
${categoriesSummary}

Active Listings:
${listingsSummary}

Keep answers practical, under 120 words, and always mention UGX prices or Eastern Uganda hubs where relevant.`
}

function buildLocalFallback(query: string): { content: string; insights: string[] } {
  const q = query.toLowerCase()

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

    const systemPrompt = buildMarketContext()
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
      data: buildLocalFallback(query),
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
