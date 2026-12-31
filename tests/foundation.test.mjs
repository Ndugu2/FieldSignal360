import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const repoRoot = path.resolve(process.cwd())

test('Core project structure directories exist', () => {
  const required = [
    'src/app',
    'src/components',
    'backend',
    'ai-service',
    'database',
    'automation',
    'docs',
    'docker',
    'tests',
    'analytics',
  ]
  for (const rel of required) {
    assert.equal(fs.existsSync(path.join(repoRoot, rel)), true, `Missing directory: ${rel}`)
  }
})

test('Database schemas include all 9 Phase 4 tables and UGX defaults', () => {
  const pgSchema = fs.readFileSync(path.join(repoRoot, 'database/schema.postgres.sql'), 'utf8')
  const requiredTables = [
    'users',
    'farmer_profiles',
    'buyer_profiles',
    'organisations',
    'farms',
    'locations',
    'crops',
    'farm_crops',
    'produce_listings',
  ]
  for (const table of requiredTables) {
    assert.match(pgSchema, new RegExp(`CREATE TABLE ${table}\\b`), `Missing PG table: ${table}`)
  }
  assert.match(pgSchema, /DEFAULT 'UGX'/)
  assert.match(pgSchema, /'ngo'/)

  const mysqlSchema = fs.readFileSync(path.join(repoRoot, 'database/schema.sql'), 'utf8')
  assert.match(mysqlSchema, /CREATE TABLE produce_listings/)
  assert.match(mysqlSchema, /DEFAULT 'UGX'/)
})

test('PostgreSQL seed file populates Phase 4 core modules', () => {
  const pgSeed = fs.readFileSync(path.join(repoRoot, 'database/seed.postgres.sql'), 'utf8')
  for (const table of [
    'users',
    'locations',
    'organisations',
    'farmer_profiles',
    'buyer_profiles',
    'crop_categories',
    'crops',
    'farms',
    'farm_crops',
    'produce_listings',
  ]) {
    assert.match(pgSeed, new RegExp(`INSERT INTO ${table}\\b`), `Missing seed data for: ${table}`)
  }
})

test('All Phase 4 API route handlers exist', () => {
  const requiredRoutes = [
    'src/app/api/auth/register/route.ts',
    'src/app/api/auth/login/route.ts',
    'src/app/api/users/me/route.ts',
    'src/app/api/users/route.ts',
    'src/app/api/farmers/route.ts',
    'src/app/api/buyers/route.ts',
    'src/app/api/organisations/route.ts',
    'src/app/api/farms/route.ts',
    'src/app/api/farms/[id]/route.ts',
    'src/app/api/locations/route.ts',
    'src/app/api/crops/route.ts',
    'src/app/api/farm-crops/route.ts',
    'src/app/api/listings/route.ts',
    'src/app/api/listings/[id]/route.ts',
    'src/app/api/orders/route.ts',
    'src/app/api/orders/[id]/route.ts',
    'src/app/api/payments/route.ts',
    'src/app/api/market-prices/route.ts',
    'src/app/api/saved-items/route.ts',
    'src/app/api/ngo-programs/route.ts',
    'src/app/api/notifications/route.ts',
    'src/app/api/notifications/[id]/route.ts',
    'src/app/api/messages/route.ts',
    'src/app/api/health/route.ts',
  ]
  for (const rel of requiredRoutes) {
    assert.equal(fs.existsSync(path.join(repoRoot, rel)), true, `Missing API route: ${rel}`)
  }
})

test('Environment template documents PostgreSQL, AI, and automation keys', () => {
  const env = fs.readFileSync(path.join(repoRoot, '.env.example'), 'utf8')
  assert.match(env, /DATABASE_URL=/)
  assert.match(env, /GOOGLE_AI_API_KEY=/)
  assert.match(env, /OPENAI_API_KEY=/)
  assert.match(env, /N8N_ORDER_WEBHOOK_URL=/)
})
