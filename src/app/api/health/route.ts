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
    ai: {
      geminiConfigured: Boolean(process.env.GOOGLE_AI_API_KEY),
      openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    },
    automation: {
      webhookConfigured: Boolean(process.env.N8N_ORDER_WEBHOOK_URL),
    },
  })
}
