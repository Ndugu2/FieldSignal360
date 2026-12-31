import { pgQuery, withPgTransaction, type DataSourceMode } from '@/lib/db'
import { getMemoryDb, nextId } from '@/lib/store'
import type {
  Conversation,
  MarketPrice,
  Message,
  NgoProgram,
  NgoProgramCategory,
  NgoProgramStatus,
  Notification,
  NotificationType,
  Order,
  OrderItem,
  OrderWithItems,
  Payment,
  PaymentStatus,
  SavedItem,
} from '@/types'

export interface RepoResult<T> {
  data: T
  source: DataSourceMode
}

function nowIso(): string {
  return new Date().toISOString()
}

function toIso(val: unknown): string {
  if (val instanceof Date) return val.toISOString()
  if (typeof val === 'string') return val
  return nowIso()
}

function toNum(val: unknown, fallback = 0): number {
  const n = Number(val)
  return Number.isFinite(n) ? n : fallback
}

// ---------------------------------------------------------------------------
// 1. Orders & Order Items
// ---------------------------------------------------------------------------

function mapPgOrder(r: Record<string, unknown>): Order {
  return {
    id: Number(r.id),
    buyer_profile_id: Number(r.buyer_profile_id),
    order_number: String(r.order_number),
    total_amount: toNum(r.total_amount),
    currency: String(r.currency || 'UGX'),
    status: r.status as Order['status'],
    shipping_address: String(r.shipping_address),
    billing_address: r.billing_address ? String(r.billing_address) : undefined,
    notes: r.notes ? String(r.notes) : undefined,
    created_at: toIso(r.created_at),
    updated_at: toIso(r.updated_at),
  }
}

export async function listOrders(filters?: {
  buyer_profile_id?: number
  status?: string
}): Promise<RepoResult<Order[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT * FROM orders ORDER BY id DESC`
  )
  let rows: Order[]
  let source: DataSourceMode
  if (pgRes) {
    source = 'postgresql'
    rows = pgRes.rows.map(mapPgOrder)
  } else {
    source = 'memory-fallback'
    rows = getMemoryDb().orders.map((o) => ({ ...o }))
  }

  if (filters?.buyer_profile_id != null && Number.isFinite(filters.buyer_profile_id)) {
    rows = rows.filter((o) => o.buyer_profile_id === filters.buyer_profile_id)
  }
  if (filters?.status) {
    rows = rows.filter((o) => o.status === filters.status)
  }

  return { data: rows, source }
}

export async function listOrdersForFarmer(
  farmerProfileId: number
): Promise<RepoResult<Order[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT DISTINCT o.*
     FROM orders o
     JOIN order_items oi ON oi.order_id = o.id
     JOIN produce_listings pl ON pl.id = oi.produce_listing_id
     WHERE pl.farmer_profile_id = $1
     ORDER BY o.id DESC`,
    [farmerProfileId]
  )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map(mapPgOrder),
    }
  }

  const db = getMemoryDb()
  const listingIds = new Set(
    db.produce_listings
      .filter((listing) => listing.farmer_profile_id === farmerProfileId)
      .map((listing) => listing.id)
  )
  const orderIds = new Set(
    db.order_items
      .filter((item) => listingIds.has(item.produce_listing_id))
      .map((item) => item.order_id)
  )
  return {
    source: 'memory-fallback',
    data: db.orders.filter((order) => orderIds.has(order.id)).map((order) => ({ ...order })),
  }
}

export async function getOrderByIdOrNumber(
  idOrNumber: string | number
): Promise<RepoResult<OrderWithItems | null>> {
  const str = String(idOrNumber).trim()
  const numericId = /^\d+$/.test(str) ? Number(str) : null

  const pgRes =
    numericId != null
      ? await pgQuery<Record<string, unknown>>(
          `SELECT * FROM orders WHERE id = $1 LIMIT 1`,
          [numericId]
        )
      : await pgQuery<Record<string, unknown>>(
          `SELECT * FROM orders WHERE LOWER(order_number) = LOWER($1) LIMIT 1`,
          [str]
        )
  if (pgRes) {
    const r = pgRes.rows[0]
    if (!r) return { source: 'postgresql', data: null }
    const order = mapPgOrder(r)
    const itemsRes = await pgQuery<Record<string, unknown>>(
      `SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC`,
      [order.id]
    )
    const items: OrderItem[] = (itemsRes?.rows || []).map((i) => ({
      id: Number(i.id),
      order_id: Number(i.order_id),
      produce_listing_id: Number(i.produce_listing_id),
      quantity: toNum(i.quantity),
      unit: String(i.unit || 'kg'),
      price_per_unit: toNum(i.price_per_unit),
      total_price: toNum(i.total_price),
      currency: String(i.currency || 'UGX'),
      created_at: toIso(i.created_at),
    }))
    return { source: 'postgresql', data: { ...order, items } }
  }

  const db = getMemoryDb()
  const order = db.orders.find((o) =>
    numericId != null ? o.id === numericId : o.order_number.toLowerCase() === str.toLowerCase()
  )
  if (!order) return { source: 'memory-fallback', data: null }
  const items = db.order_items.filter((i) => i.order_id === order.id).map((i) => ({ ...i }))
  return { source: 'memory-fallback', data: { ...order, items } }
}

export async function createOrder(input: {
  buyer_profile_id: number
  total_amount: number
  shipping_address: string
  billing_address?: string
  notes?: string
  items?: Array<{
    produce_listing_id: number
    quantity: number
    unit?: string
    price_per_unit: number
  }>
}): Promise<RepoResult<OrderWithItems>> {
  const db = getMemoryDb()
  const orderNumber = `ORD-${2402 + db.orders.length}`
  const billing = input.billing_address || input.shipping_address

  const txResult = await withPgTransaction(async (client) => {
    const pgRes = await client.query<Record<string, unknown>>(
      `WITH next_id AS (
         SELECT nextval(pg_get_serial_sequence('orders', 'id'))::int AS id
       )
       INSERT INTO orders (id, buyer_profile_id, order_number, total_amount, currency, status, shipping_address, billing_address, notes)
       SELECT id, $1, 'ORD-' || LPAD(id::text, 6, '0'), $2, 'UGX', 'pending', $3, $4, $5
       FROM next_id
       RETURNING *`,
      [
        input.buyer_profile_id,
        input.total_amount,
        input.shipping_address,
        billing,
        input.notes || null,
      ]
    )
    if (!pgRes.rows[0]) throw new Error('Order insert returned no row')
    const order = mapPgOrder(pgRes.rows[0])
    const savedItems: OrderItem[] = []
    if (Array.isArray(input.items)) {
      for (const item of input.items) {
        const qty = toNum(item.quantity, 1)
        const price = toNum(item.price_per_unit, 0)
        const itemRes = await client.query<Record<string, unknown>>(
          `INSERT INTO order_items (order_id, produce_listing_id, quantity, unit, price_per_unit, total_price, currency)
           VALUES ($1, $2, $3, $4, $5, $6, 'UGX')
           RETURNING *`,
          [order.id, item.produce_listing_id, qty, item.unit || 'kg', price, qty * price]
        )
        if (itemRes?.rows[0]) {
          const i = itemRes.rows[0]
          savedItems.push({
            id: Number(i.id),
            order_id: Number(i.order_id),
            produce_listing_id: Number(i.produce_listing_id),
            quantity: toNum(i.quantity),
            unit: String(i.unit || 'kg'),
            price_per_unit: toNum(i.price_per_unit),
            total_price: toNum(i.total_price),
            currency: String(i.currency || 'UGX'),
            created_at: toIso(i.created_at),
          })
        }
      }
    }
    return { order, items: savedItems }
  })
  if (txResult) {
    return { source: 'postgresql', data: { ...txResult.order, items: txResult.items } }
  }

  const ts = nowIso()
  const newOrder: Order = {
    id: nextId(db.orders),
    buyer_profile_id: input.buyer_profile_id,
    order_number: orderNumber,
    total_amount: input.total_amount,
    currency: 'UGX',
    status: 'pending',
    shipping_address: input.shipping_address,
    billing_address: billing,
    notes: input.notes,
    created_at: ts,
    updated_at: ts,
  }
  db.orders.unshift(newOrder)

  const createdItems: OrderItem[] = []
  if (Array.isArray(input.items)) {
    for (const item of input.items) {
      const qty = toNum(item.quantity, 1)
      const price = toNum(item.price_per_unit, 0)
      const oi: OrderItem = {
        id: nextId(db.order_items),
        order_id: newOrder.id,
        produce_listing_id: item.produce_listing_id,
        quantity: qty,
        unit: item.unit || 'kg',
        price_per_unit: price,
        total_price: qty * price,
        currency: 'UGX',
        created_at: ts,
      }
      db.order_items.push(oi)
      createdItems.push(oi)
    }
  }

  return { source: 'memory-fallback', data: { ...newOrder, items: createdItems } }
}

export async function updateOrderStatus(
  idOrNumber: string | number,
  status: Order['status']
): Promise<RepoResult<Order | null>> {
  const str = String(idOrNumber).trim()
  const numericId = /^\d+$/.test(str) ? Number(str) : null

  const pgRes =
    numericId != null
      ? await pgQuery<Record<string, unknown>>(
          `UPDATE orders SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
          [numericId, status]
        )
      : await pgQuery<Record<string, unknown>>(
          `UPDATE orders SET status = $2, updated_at = NOW() WHERE LOWER(order_number) = LOWER($1) RETURNING *`,
          [str, status]
        )
  if (pgRes) {
    const r = pgRes.rows[0]
    return { source: 'postgresql', data: r ? mapPgOrder(r) : null }
  }

  const db = getMemoryDb()
  const target = db.orders.find((o) =>
    numericId != null ? o.id === numericId : o.order_number.toLowerCase() === str.toLowerCase()
  )
  if (!target) return { source: 'memory-fallback', data: null }
  target.status = status
  target.updated_at = nowIso()
  return { source: 'memory-fallback', data: { ...target } }
}

// ---------------------------------------------------------------------------
// 2. Payments
// ---------------------------------------------------------------------------

export async function listPayments(orderId?: number): Promise<RepoResult<Payment[]>> {
  const pgRes =
    orderId != null
      ? await pgQuery<Record<string, unknown>>(
          `SELECT p.*, o.order_number
           FROM payments p
           JOIN orders o ON o.id = p.order_id
           WHERE p.order_id = $1
           ORDER BY p.id DESC`,
          [orderId]
        )
      : await pgQuery<Record<string, unknown>>(
          `SELECT p.*, o.order_number
           FROM payments p
           JOIN orders o ON o.id = p.order_id
           ORDER BY p.id DESC`
        )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        order_id: Number(r.order_id),
        order_number: r.order_number ? String(r.order_number) : undefined,
        amount: toNum(r.amount),
        currency: String(r.currency || 'UGX'),
        payment_method: String(r.payment_method),
        payment_status: r.payment_status as PaymentStatus,
        transaction_id: r.transaction_id ? String(r.transaction_id) : undefined,
        payment_date: r.payment_date ? toIso(r.payment_date) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      })),
    }
  }

  const db = getMemoryDb()
  let rows = db.payments
  if (orderId != null) {
    rows = rows.filter((p) => p.order_id === orderId)
  }
  return {
    source: 'memory-fallback',
    data: rows.map((p) => ({
      ...p,
      order_number: p.order_number || db.orders.find((o) => o.id === p.order_id)?.order_number,
    })),
  }
}

export async function createPayment(input: {
  order_id: number
  amount: number
  payment_method: string
  payment_status?: PaymentStatus
  transaction_id?: string
}): Promise<RepoResult<Payment>> {
  const status: PaymentStatus = input.payment_status || 'pending'
  const txId = input.transaction_id || `TX-${Date.now()}`
  const paidAt = status === 'completed' ? nowIso() : null

  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO payments (order_id, amount, currency, payment_method, payment_status, transaction_id, payment_date)
     VALUES ($1, $2, 'UGX', $3, $4, $5, $6)
     RETURNING *`,
    [input.order_id, input.amount, input.payment_method, status, txId, paidAt]
  )
  if (pgRes && pgRes.rows[0]) {
    if (status === 'completed') {
      await pgQuery(
        `UPDATE orders SET status = 'confirmed', updated_at = NOW()
         WHERE id = $1 AND status = 'pending'`,
        [input.order_id]
      )
    }
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        order_id: Number(r.order_id),
        amount: toNum(r.amount),
        currency: String(r.currency || 'UGX'),
        payment_method: String(r.payment_method),
        payment_status: r.payment_status as PaymentStatus,
        transaction_id: r.transaction_id ? String(r.transaction_id) : undefined,
        payment_date: r.payment_date ? toIso(r.payment_date) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const ts = nowIso()
  const order = db.orders.find((o) => o.id === input.order_id)
  if (order && status === 'completed' && order.status === 'pending') {
    order.status = 'confirmed'
    order.updated_at = ts
  }
  const payment: Payment = {
    id: nextId(db.payments),
    order_id: input.order_id,
    order_number: order?.order_number,
    amount: input.amount,
    currency: 'UGX',
    payment_method: input.payment_method,
    payment_status: status,
    transaction_id: txId,
    payment_date: paidAt || undefined,
    created_at: ts,
    updated_at: ts,
  }
  db.payments.unshift(payment)
  return { source: 'memory-fallback', data: { ...payment } }
}

export async function updatePaymentStatus(
  reference: string,
  status: PaymentStatus
): Promise<RepoResult<Payment | null>> {
  const normalized = reference.trim()
  const paidAt = status === 'completed' ? nowIso() : null
  const pgRes = await pgQuery<Record<string, unknown>>(
    `UPDATE payments p
     SET payment_status = $2::varchar,
         payment_date = CASE WHEN $2::varchar = 'completed' THEN COALESCE(p.payment_date, NOW()) ELSE p.payment_date END,
         updated_at = NOW()
     FROM orders o
     WHERE p.order_id = o.id
       AND (p.transaction_id = $1 OR o.order_number = $1)
     RETURNING p.*`,
    [normalized, status]
  )
  if (pgRes) {
    const r = pgRes.rows[0]
    if (!r) return { source: 'postgresql', data: null }
    if (status === 'completed') {
      await pgQuery(
        `UPDATE orders SET status = 'confirmed', updated_at = NOW()
         WHERE id = $1 AND status = 'pending'`,
        [Number(r.order_id)]
      )
    } else if (status === 'refunded') {
      await updateOrderStatus(Number(r.order_id), 'refunded')
    }
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        order_id: Number(r.order_id),
        amount: toNum(r.amount),
        currency: String(r.currency || 'UGX'),
        payment_method: String(r.payment_method),
        payment_status: r.payment_status as PaymentStatus,
        transaction_id: r.transaction_id ? String(r.transaction_id) : undefined,
        payment_date: r.payment_date ? toIso(r.payment_date) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const payment = db.payments.find((row) =>
    row.transaction_id === normalized ||
    db.orders.find((order) => order.id === row.order_id)?.order_number === normalized
  )
  if (!payment) return { source: 'memory-fallback', data: null }
  payment.payment_status = status
  payment.updated_at = nowIso()
  if (status === 'completed') payment.payment_date = paidAt || undefined
  const order = db.orders.find((row) => row.id === payment.order_id)
  if (order && status === 'completed' && order.status === 'pending') order.status = 'confirmed'
  if (order && status === 'refunded') order.status = 'refunded'
  return { source: 'memory-fallback', data: { ...payment } }
}

// ---------------------------------------------------------------------------
// 3. Market Prices
// ---------------------------------------------------------------------------

export async function listMarketPrices(filters?: {
  crop?: string
  district?: string
  category?: string
}): Promise<RepoResult<MarketPrice[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT mp.*, c.name AS crop_name, cc.name AS category, l.district
     FROM market_prices mp
     JOIN crops c ON c.id = mp.crop_id
     JOIN crop_categories cc ON cc.id = c.category_id
     LEFT JOIN locations l ON l.id = mp.location_id
     ORDER BY mp.price_date DESC, mp.id DESC`
  )
  let rows: MarketPrice[]
  let source: DataSourceMode
  if (pgRes) {
    source = 'postgresql'
    rows = pgRes.rows.map((r) => ({
      id: Number(r.id),
      crop_id: Number(r.crop_id),
      crop_name: r.crop_name ? String(r.crop_name) : undefined,
      category: r.category ? String(r.category) : undefined,
      location_id: r.location_id != null ? Number(r.location_id) : undefined,
      district: r.district ? String(r.district) : undefined,
      price_per_unit: toNum(r.price_per_unit),
      unit: String(r.unit || 'kg'),
      currency: String(r.currency || 'UGX'),
      price_date: String(r.price_date),
      source: r.source ? String(r.source) : undefined,
      created_at: toIso(r.created_at),
    }))
  } else {
    source = 'memory-fallback'
    rows = getMemoryDb().market_prices.map((m) => ({ ...m }))
  }

  if (filters?.crop) {
    const q = filters.crop.toLowerCase()
    rows = rows.filter((m) => (m.crop_name || '').toLowerCase().includes(q))
  }
  if (filters?.district) {
    const q = filters.district.toLowerCase()
    rows = rows.filter((m) => (m.district || '').toLowerCase() === q)
  }
  if (filters?.category) {
    const q = filters.category.toLowerCase()
    rows = rows.filter((m) => (m.category || '').toLowerCase().includes(q))
  }

  return { data: rows, source }
}

export async function createMarketPrice(input: {
  crop_id: number
  location_id?: number
  price_per_unit: number
  unit?: string
  price_date?: string
  source?: string
}): Promise<RepoResult<MarketPrice>> {
  const unit = input.unit || 'kg'
  const priceDate = input.price_date || nowIso().split('T')[0]
  const srcLabel = input.source || 'FieldSignal 360 Enumerators'

  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO market_prices (crop_id, location_id, price_per_unit, unit, currency, price_date, source)
     VALUES ($1, $2, $3, $4, 'UGX', $5::date, $6)
     RETURNING *`,
    [input.crop_id, input.location_id || null, input.price_per_unit, unit, priceDate, srcLabel]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        crop_id: Number(r.crop_id),
        location_id: r.location_id != null ? Number(r.location_id) : undefined,
        price_per_unit: toNum(r.price_per_unit),
        unit: String(r.unit || 'kg'),
        currency: String(r.currency || 'UGX'),
        price_date: String(r.price_date),
        source: r.source ? String(r.source) : undefined,
        created_at: toIso(r.created_at),
      },
    }
  }

  const db = getMemoryDb()
  const crop = db.crops.find((c) => c.id === input.crop_id)
  const loc = input.location_id ? db.locations.find((l) => l.id === input.location_id) : undefined
  const created: MarketPrice = {
    id: nextId(db.market_prices),
    crop_id: input.crop_id,
    crop_name: crop?.name,
    category: crop?.category,
    location_id: loc?.id,
    district: loc?.district,
    price_per_unit: input.price_per_unit,
    unit,
    currency: 'UGX',
    price_date: priceDate,
    source: srcLabel,
    created_at: nowIso(),
  }
  db.market_prices.unshift(created)
  return { source: 'memory-fallback', data: { ...created } }
}

// ---------------------------------------------------------------------------
// 4. Saved Items
// ---------------------------------------------------------------------------

export async function listSavedItems(userId: number): Promise<RepoResult<SavedItem[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT si.*, pl.title, pl.price_per_unit, pl.unit, l.district
     FROM saved_items si
     JOIN produce_listings pl ON pl.id = si.produce_listing_id
     LEFT JOIN locations l ON l.id = pl.location_id
     WHERE si.user_id = $1
     ORDER BY si.id DESC`,
    [userId]
  )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        user_id: Number(r.user_id),
        produce_listing_id: Number(r.produce_listing_id),
        title: r.title ? String(r.title) : undefined,
        price_per_unit: r.price_per_unit != null ? Number(r.price_per_unit) : undefined,
        unit: r.unit ? String(r.unit) : undefined,
        district: r.district ? String(r.district) : undefined,
        created_at: toIso(r.created_at),
      })),
    }
  }

  const db = getMemoryDb()
  const rows = db.saved_items
    .filter((s) => s.user_id === userId)
    .map((s) => {
      const listing = db.produce_listings.find((p) => p.id === s.produce_listing_id)
      return {
        ...s,
        title: listing?.title || s.title,
        price_per_unit: listing?.price_per_unit ?? s.price_per_unit,
        unit: listing?.unit || s.unit,
        district: listing?.district || s.district,
      }
    })
  return { source: 'memory-fallback', data: rows }
}

export async function saveItem(userId: number, produceListingId: number): Promise<RepoResult<SavedItem>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO saved_items (user_id, produce_listing_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, produce_listing_id) DO UPDATE SET user_id = EXCLUDED.user_id
     RETURNING *`,
    [userId, produceListingId]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        produce_listing_id: Number(r.produce_listing_id),
        created_at: toIso(r.created_at),
      },
    }
  }

  const db = getMemoryDb()
  const existing = db.saved_items.find(
    (s) => s.user_id === userId && s.produce_listing_id === produceListingId
  )
  if (existing) return { source: 'memory-fallback', data: { ...existing } }

  const listing = db.produce_listings.find((p) => p.id === produceListingId)
  const created: SavedItem = {
    id: nextId(db.saved_items),
    user_id: userId,
    produce_listing_id: produceListingId,
    title: listing?.title,
    price_per_unit: listing?.price_per_unit,
    unit: listing?.unit,
    district: listing?.district,
    created_at: nowIso(),
  }
  db.saved_items.unshift(created)
  return { source: 'memory-fallback', data: { ...created } }
}

export async function removeSavedItem(userId: number, produceListingId: number): Promise<RepoResult<boolean>> {
  const pgRes = await pgQuery(
    `DELETE FROM saved_items WHERE user_id = $1 AND produce_listing_id = $2`,
    [userId, produceListingId]
  )
  if (pgRes) {
    return { source: 'postgresql', data: (pgRes.rowCount || 0) > 0 }
  }
  const db = getMemoryDb()
  const idx = db.saved_items.findIndex(
    (s) => s.user_id === userId && s.produce_listing_id === produceListingId
  )
  if (idx === -1) return { source: 'memory-fallback', data: false }
  db.saved_items.splice(idx, 1)
  return { source: 'memory-fallback', data: true }
}

// ---------------------------------------------------------------------------
// 5. NGO Programs
// ---------------------------------------------------------------------------

export async function listNgoPrograms(status?: string): Promise<RepoResult<NgoProgram[]>> {
  const pgRes = status
    ? await pgQuery<Record<string, unknown>>(
        `SELECT np.*, l.district
         FROM ngo_programs np
         LEFT JOIN locations l ON l.id = np.location_id
         WHERE np.status = $1
         ORDER BY np.id DESC`,
        [status]
      )
    : await pgQuery<Record<string, unknown>>(
        `SELECT np.*, l.district
         FROM ngo_programs np
         LEFT JOIN locations l ON l.id = np.location_id
         ORDER BY np.id DESC`
      )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        manager_user_id: Number(r.manager_user_id),
        location_id: r.location_id != null ? Number(r.location_id) : undefined,
        district: r.district ? String(r.district) : undefined,
        name: String(r.name),
        category: r.category as NgoProgramCategory,
        farmers_reached: toNum(r.farmers_reached),
        progress_pct: toNum(r.progress_pct),
        impact_value_ugx: toNum(r.impact_value_ugx),
        status: r.status as NgoProgramStatus,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      })),
    }
  }

  const db = getMemoryDb()
  let rows = db.ngo_programs
  if (status) rows = rows.filter((p) => p.status === status)
  return { source: 'memory-fallback', data: rows.map((p) => ({ ...p })) }
}

export async function createNgoProgram(input: {
  manager_user_id: number
  location_id?: number
  district?: string
  name: string
  category?: NgoProgramCategory
  farmers_reached?: number
  progress_pct?: number
  impact_value_ugx?: number
  status?: NgoProgramStatus
}): Promise<RepoResult<NgoProgram>> {
  const category: NgoProgramCategory = input.category || 'training'
  const status: NgoProgramStatus = input.status || 'active'
  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO ngo_programs (manager_user_id, location_id, name, category, farmers_reached, progress_pct, impact_value_ugx, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      input.manager_user_id,
      input.location_id || null,
      input.name.trim(),
      category,
      input.farmers_reached ?? 0,
      Math.max(0, Math.min(100, input.progress_pct ?? 0)),
      input.impact_value_ugx ?? 0,
      status,
    ]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        manager_user_id: Number(r.manager_user_id),
        location_id: r.location_id != null ? Number(r.location_id) : undefined,
        district: input.district,
        name: String(r.name),
        category: r.category as NgoProgramCategory,
        farmers_reached: toNum(r.farmers_reached),
        progress_pct: toNum(r.progress_pct),
        impact_value_ugx: toNum(r.impact_value_ugx),
        status: r.status as NgoProgramStatus,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const ts = nowIso()
  const loc =
    (input.location_id && db.locations.find((l) => l.id === input.location_id)) ||
    (input.district && db.locations.find((l) => l.district.toLowerCase() === input.district!.toLowerCase())) ||
    undefined
  const created: NgoProgram = {
    id: nextId(db.ngo_programs),
    manager_user_id: input.manager_user_id,
    location_id: loc?.id,
    district: loc?.district || input.district,
    name: input.name.trim(),
    category,
    farmers_reached: input.farmers_reached ?? 0,
    progress_pct: Math.max(0, Math.min(100, input.progress_pct ?? 0)),
    impact_value_ugx: input.impact_value_ugx ?? 0,
    status,
    created_at: ts,
    updated_at: ts,
  }
  db.ngo_programs.unshift(created)
  return { source: 'memory-fallback', data: { ...created } }
}

// ---------------------------------------------------------------------------
// 6. Notifications
// ---------------------------------------------------------------------------

export async function listNotifications(userId: number): Promise<RepoResult<Notification[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT * FROM notifications WHERE user_id = $1 ORDER BY id DESC`,
    [userId]
  )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        user_id: Number(r.user_id),
        title: String(r.title),
        message: String(r.message),
        type: r.type as NotificationType,
        href: r.href ? String(r.href) : undefined,
        is_read: Boolean(r.is_read),
        related_id: r.related_id != null ? Number(r.related_id) : undefined,
        related_type: r.related_type ? String(r.related_type) : undefined,
        created_at: toIso(r.created_at),
      })),
    }
  }
  return {
    source: 'memory-fallback',
    data: getMemoryDb().notifications.filter((n) => n.user_id === userId).map((n) => ({ ...n })),
  }
}

export async function createNotification(input: {
  user_id: number
  title: string
  message: string
  type?: NotificationType
  href?: string
}): Promise<RepoResult<Notification>> {
  const type: NotificationType = input.type || 'system'
  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO notifications (user_id, title, message, type, href, is_read)
     VALUES ($1, $2, $3, $4, $5, FALSE)
     RETURNING *`,
    [input.user_id, input.title.trim(), input.message.trim(), type, input.href || null]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        title: String(r.title),
        message: String(r.message),
        type: r.type as NotificationType,
        href: r.href ? String(r.href) : undefined,
        is_read: Boolean(r.is_read),
        created_at: toIso(r.created_at),
      },
    }
  }
  const db = getMemoryDb()
  const created: Notification = {
    id: nextId(db.notifications),
    user_id: input.user_id,
    title: input.title.trim(),
    message: input.message.trim(),
    type,
    href: input.href,
    is_read: false,
    created_at: nowIso(),
  }
  db.notifications.unshift(created)
  return { source: 'memory-fallback', data: { ...created } }
}

export async function markNotificationRead(
  userId: number,
  notificationId: number
): Promise<RepoResult<Notification | null>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2 RETURNING *`,
    [notificationId, userId]
  )
  if (pgRes) {
    const r = pgRes.rows[0]
    if (!r) return { source: 'postgresql', data: null }
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        title: String(r.title),
        message: String(r.message),
        type: r.type as NotificationType,
        href: r.href ? String(r.href) : undefined,
        is_read: Boolean(r.is_read),
        created_at: toIso(r.created_at),
      },
    }
  }
  const target = getMemoryDb().notifications.find(
    (n) => n.id === notificationId && n.user_id === userId
  )
  if (!target) return { source: 'memory-fallback', data: null }
  target.is_read = true
  return { source: 'memory-fallback', data: { ...target } }
}

// ---------------------------------------------------------------------------
// 7. Conversations & Messages
// ---------------------------------------------------------------------------

export async function listUserConversations(userId: number): Promise<
  RepoResult<Array<Conversation & { last_message?: Message; messages_count: number }>>
> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT * FROM conversations WHERE user1_id = $1 OR user2_id = $1 ORDER BY updated_at DESC`,
    [userId]
  )
  if (pgRes) {
    const out: Array<Conversation & { last_message?: Message; messages_count: number }> = []
    for (const r of pgRes.rows) {
      const conv: Conversation = {
        id: Number(r.id),
        user1_id: Number(r.user1_id),
        user2_id: Number(r.user2_id),
        produce_listing_id: r.produce_listing_id != null ? Number(r.produce_listing_id) : undefined,
        status: r.status as Conversation['status'],
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      }
      const msgs = await pgQuery<Record<string, unknown>>(
        `SELECT m.*, CONCAT(u.first_name, ' ', u.last_name) AS sender_name
         FROM messages m
         JOIN users u ON u.id = m.sender_id
         WHERE m.conversation_id = $1
         ORDER BY m.id DESC`,
        [conv.id]
      )
      const last = msgs?.rows[0]
      out.push({
        ...conv,
        messages_count: msgs?.rows.length || 0,
        last_message: last
          ? {
              id: Number(last.id),
              conversation_id: Number(last.conversation_id),
              sender_id: Number(last.sender_id),
              sender_name: last.sender_name ? String(last.sender_name) : undefined,
              message: String(last.message),
              is_read: Boolean(last.is_read),
              created_at: toIso(last.created_at),
            }
          : undefined,
      })
    }
    return { source: 'postgresql', data: out }
  }

  const db = getMemoryDb()
  const rows = db.conversations
    .filter((c) => c.user1_id === userId || c.user2_id === userId)
    .map((c) => {
      const convMsgs = db.messages.filter((m) => m.conversation_id === c.id)
      const last = convMsgs[convMsgs.length - 1]
      return {
        ...c,
        messages_count: convMsgs.length,
        last_message: last ? { ...last } : undefined,
      }
    })
  return { source: 'memory-fallback', data: rows }
}

export async function listConversationMessages(
  conversationId: number,
  userId: number
): Promise<RepoResult<Message[] | null>> {
  const pgConv = await pgQuery<Record<string, unknown>>(
    `SELECT user1_id, user2_id FROM conversations WHERE id = $1 LIMIT 1`,
    [conversationId]
  )
  if (pgConv) {
    const c = pgConv.rows[0]
    if (!c) return { source: 'postgresql', data: null }
    if (Number(c.user1_id) !== userId && Number(c.user2_id) !== userId) {
      return { source: 'postgresql', data: null }
    }
    const msgs = await pgQuery<Record<string, unknown>>(
      `SELECT m.*, CONCAT(u.first_name, ' ', u.last_name) AS sender_name
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.conversation_id = $1
       ORDER BY m.id ASC`,
      [conversationId]
    )
    return {
      source: 'postgresql',
      data: (msgs?.rows || []).map((m) => ({
        id: Number(m.id),
        conversation_id: Number(m.conversation_id),
        sender_id: Number(m.sender_id),
        sender_name: m.sender_name ? String(m.sender_name) : undefined,
        message: String(m.message),
        is_read: Boolean(m.is_read),
        created_at: toIso(m.created_at),
      })),
    }
  }

  const db = getMemoryDb()
  const conv = db.conversations.find((c) => c.id === conversationId)
  if (!conv || (conv.user1_id !== userId && conv.user2_id !== userId)) {
    return { source: 'memory-fallback', data: null }
  }
  return {
    source: 'memory-fallback',
    data: db.messages.filter((m) => m.conversation_id === conversationId).map((m) => ({ ...m })),
  }
}

export async function sendMessage(input: {
  sender_id: number
  recipient_id: number
  conversation_id?: number
  produce_listing_id?: number
  message: string
}): Promise<RepoResult<Message>> {
  const pgExisting =
    input.conversation_id != null
      ? await pgQuery<Record<string, unknown>>(
          `SELECT id FROM conversations WHERE id = $1 LIMIT 1`,
          [input.conversation_id]
        )
      : await pgQuery<Record<string, unknown>>(
          `SELECT id FROM conversations
           WHERE ((user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1))
           LIMIT 1`,
          [input.sender_id, input.recipient_id]
        )

  if (pgExisting) {
    let convId = pgExisting.rows[0] ? Number(pgExisting.rows[0].id) : 0
    if (!convId) {
      const created = await pgQuery<Record<string, unknown>>(
        `INSERT INTO conversations (user1_id, user2_id, produce_listing_id, status)
         VALUES ($1, $2, $3, 'active')
         RETURNING id`,
        [input.sender_id, input.recipient_id, input.produce_listing_id || null]
      )
      convId = Number(created?.rows[0]?.id || 0)
    }
    const inserted = await pgQuery<Record<string, unknown>>(
      `INSERT INTO messages (conversation_id, sender_id, message, is_read)
       VALUES ($1, $2, $3, FALSE)
       RETURNING *`,
      [convId, input.sender_id, input.message.trim()]
    )
    await pgQuery(`UPDATE conversations SET updated_at = NOW() WHERE id = $1`, [convId])
    const r = inserted!.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        conversation_id: Number(r.conversation_id),
        sender_id: Number(r.sender_id),
        message: String(r.message),
        is_read: Boolean(r.is_read),
        created_at: toIso(r.created_at),
      },
    }
  }

  const db = getMemoryDb()
  const ts = nowIso()
  let conv =
    input.conversation_id != null
      ? db.conversations.find((c) => c.id === input.conversation_id)
      : db.conversations.find(
          (c) =>
            (c.user1_id === input.sender_id && c.user2_id === input.recipient_id) ||
            (c.user1_id === input.recipient_id && c.user2_id === input.sender_id)
        )
  if (!conv) {
    conv = {
      id: nextId(db.conversations),
      user1_id: input.sender_id,
      user2_id: input.recipient_id,
      produce_listing_id: input.produce_listing_id,
      status: 'active',
      created_at: ts,
      updated_at: ts,
    }
    db.conversations.unshift(conv)
  } else {
    conv.updated_at = ts
  }

  const sender = db.users.find((u) => u.id === input.sender_id)
  const msg: Message = {
    id: nextId(db.messages),
    conversation_id: conv.id,
    sender_id: input.sender_id,
    sender_name: sender ? `${sender.first_name} ${sender.last_name}` : undefined,
    message: input.message.trim(),
    is_read: false,
    created_at: ts,
  }
  db.messages.push(msg)
  return { source: 'memory-fallback', data: { ...msg } }
}
