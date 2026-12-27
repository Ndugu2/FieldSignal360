import { NextResponse } from 'next/server'
import net from 'node:net'

function checkTcpPort(host: string, port: number, timeoutMs = 800): Promise<boolean> {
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

async function checkUrlPort(rawUrl: string, defaultPort: number): Promise<boolean> {
  try {
    // Handle comma-separated mongodb replica URIs by checking the first host
    const normalized = rawUrl.includes(',')
      ? rawUrl.replace(/^(mongodb(?:\+srv)?:\/\/(?:[^@]+@)?)([^,/]+).*$/, '$1$2')
      : rawUrl
    const parsed = new URL(normalized)
    return await checkTcpPort(parsed.hostname, Number(parsed.port) || defaultPort)
  } catch {
    return false
  }
}

export async function GET() {
  const dbUrl = process.env.DATABASE_URL || ''
  let dbEngine: 'postgresql' | 'mysql' | 'mock-fallback' = 'mock-fallback'
  let dbReachable = false

  if (dbUrl) {
    try {
      const parsed = new URL(dbUrl)
      if (parsed.protocol.startsWith('postgres')) {
        dbEngine = 'postgresql'
        dbReachable = await checkTcpPort(parsed.hostname, Number(parsed.port) || 5432)
      } else if (parsed.protocol.startsWith('mysql')) {
        dbEngine = 'mysql'
        dbReachable = await checkTcpPort(parsed.hostname, Number(parsed.port) || 3306)
      }
    } catch {
      dbEngine = 'mock-fallback'
    }
  }

  const mongoUri = process.env.MONGO_URI || ''
  const mongoReachable = mongoUri
    ? await checkUrlPort(mongoUri, 27017)
    : await checkTcpPort('127.0.0.1', 27017, 400)

  const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8001'
  const aiServiceReachable = await checkUrlPort(aiServiceUrl, 8001)

  return NextResponse.json({
    status: 'ok',
    service: 'fieldsignal360',
    runtime: `Node.js ${process.version}`,
    timestamp: new Date().toISOString(),
    database: {
      configured: Boolean(dbUrl),
      engine: dbEngine,
      reachable: dbReachable,
      mode: dbReachable ? 'tcp-reachable' : 'in-memory-fallback',
    },
    mongodb: {
      configured: Boolean(mongoUri),
      database: process.env.MONGO_DB || 'fieldsignal_nosql',
      reachable: mongoReachable,
      mode: mongoReachable ? 'tcp-reachable' : 'local-json-fallback',
    },
    aiService: {
      url: aiServiceUrl,
      reachable: aiServiceReachable,
    },
    ai: {
      geminiConfigured: Boolean(process.env.GOOGLE_AI_API_KEY),
      openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    },
    automation: {
      webhookConfigured: Boolean(process.env.N8N_ORDER_WEBHOOK_URL),
    },
  })
}
