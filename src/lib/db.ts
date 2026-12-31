import net from 'node:net'

export interface PgQueryResult<T = Record<string, unknown>> {
  rows: T[]
  rowCount: number | null
}

interface PgPoolLike {
  query<T = Record<string, unknown>>(text: string, values?: unknown[]): Promise<PgQueryResult<T>>
  connect(): Promise<PgClientLike>
}

interface PgClientLike {
  query<T = Record<string, unknown>>(text: string, values?: unknown[]): Promise<PgQueryResult<T>>
  release(error?: Error): void
}

type PgModuleLike = {
  Pool?: new (config: { connectionString: string; max?: number; connectionTimeoutMillis?: number }) => PgPoolLike
  default?: {
    Pool?: new (config: { connectionString: string; max?: number; connectionTimeoutMillis?: number }) => PgPoolLike
  }
}

export type DataSourceMode = 'postgresql' | 'memory-fallback'

const globalForDb = globalThis as unknown as {
  __fs360PgPool?: PgPoolLike | null
  __fs360PgUnavailableUntil?: number
}

function getDatabaseUrl(): string {
  return process.env.DATABASE_URL || ''
}

export function isPostgresConfigured(): boolean {
  const url = getDatabaseUrl()
  return url.startsWith('postgresql://') || url.startsWith('postgres://')
}

function checkTcpPort(host: string, port: number, timeoutMs = 450): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket()
    let settled = false
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      socket.destroy()
      resolve(ok)
    }
    socket.setTimeout(timeoutMs)
    socket.once('connect', () => finish(true))
    socket.once('timeout', () => finish(false))
    socket.once('error', () => finish(false))
    socket.connect(port, host)
  })
}

async function loadPgPool(): Promise<PgPoolLike | null> {
  if (!isPostgresConfigured()) return null
  if (globalForDb.__fs360PgPool) return globalForDb.__fs360PgPool
  if (globalForDb.__fs360PgUnavailableUntil && Date.now() < globalForDb.__fs360PgUnavailableUntil) {
    return null
  }

  const dbUrl = getDatabaseUrl()
  try {
    const parsed = new URL(dbUrl)
    const reachable = await checkTcpPort(parsed.hostname, Number(parsed.port) || 5432)
    if (!reachable) {
      globalForDb.__fs360PgUnavailableUntil = Date.now() + 10_000
      return null
    }

    // Load `pg` dynamically at runtime so builds succeed even before `npm install pg`
    const dynamicImport = new Function('specifier', 'return import(specifier)') as (
      specifier: string
    ) => Promise<PgModuleLike>
    const mod = await dynamicImport('pg')
    const PoolCtor = mod.Pool || mod.default?.Pool
    if (!PoolCtor) {
      globalForDb.__fs360PgUnavailableUntil = Date.now() + 30_000
      return null
    }

    globalForDb.__fs360PgPool = new PoolCtor({
      connectionString: dbUrl,
      max: 10,
      connectionTimeoutMillis: 1500,
    })
    return globalForDb.__fs360PgPool
  } catch {
    globalForDb.__fs360PgUnavailableUntil = Date.now() + 10_000
    return null
  }
}

export async function pgQuery<T = Record<string, unknown>>(
  text: string,
  values: unknown[] = []
): Promise<PgQueryResult<T> | null> {
  const pool = await loadPgPool()
  if (!pool) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('PostgreSQL is not configured or reachable')
    }
    return null
  }
  try {
    return await pool.query<T>(text, values)
  } catch (err) {
    if (process.env.NODE_ENV === 'production') throw err
    console.warn('[db] PostgreSQL query failed, falling back to memory store:', err)
    return null
  }
}

export async function withPgTransaction<T>(
  callback: (client: PgClientLike) => Promise<T>
): Promise<T | null> {
  const pool = await loadPgPool()
  if (!pool) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('PostgreSQL is not configured or reachable')
    }
    return null
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function withDataSourceHeader<T>(
  mode: DataSourceMode,
  payload: T
): Promise<{ mode: DataSourceMode; payload: T }> {
  return { mode, payload }
}
