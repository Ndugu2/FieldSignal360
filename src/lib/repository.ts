import { pgQuery, withPgTransaction, type DataSourceMode } from '@/lib/db'
import { getMemoryDb, nextId, type CropCategoryRecord } from '@/lib/store'
import { getCropImage, getCategoryForCrop } from '@/lib/mock-data'
import type {
  User,
  UserRole,
  FarmerProfile,
  BuyerProfile,
  Organisation,
  OrganisationType,
  Location,
  Crop,
  Farm,
  FarmCrop,
  FarmCropStatus,
  ProduceListing,
} from '@/types'

export interface RepoResult<T> {
  data: T
  source: DataSourceMode
}

export interface FarmerProfileView extends FarmerProfile {
  first_name?: string
  last_name?: string
  email?: string
  phone?: string
  is_verified?: boolean
}

export interface BuyerProfileView extends BuyerProfile {
  first_name?: string
  last_name?: string
  email?: string
  phone?: string
  is_verified?: boolean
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
// 1. Users & Auth
// ---------------------------------------------------------------------------

export async function findUserByEmail(email: string): Promise<RepoResult<User | null>> {
  const normalized = email.trim().toLowerCase()
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name, u.phone,
            u.role, u.organization, u.organisation_id, u.is_verified, u.created_at, u.updated_at
     FROM users u
     WHERE LOWER(u.email) = $1
     LIMIT 1`,
    [normalized]
  )
  if (pgRes) {
    const row = pgRes.rows[0]
    if (!row) return { data: null, source: 'postgresql' }
    return {
      source: 'postgresql',
      data: {
        id: Number(row.id),
        email: String(row.email),
        password_hash: String(row.password_hash),
        first_name: String(row.first_name),
        last_name: String(row.last_name),
        phone: row.phone ? String(row.phone) : undefined,
        role: row.role as UserRole,
        organization: row.organization ? String(row.organization) : undefined,
        organisation_id: row.organisation_id ? Number(row.organisation_id) : undefined,
        is_verified: Boolean(row.is_verified),
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const user = db.users.find((u) => u.email.toLowerCase() === normalized) || null
  return { data: user ? { ...user } : null, source: 'memory-fallback' }
}

export async function findUserById(id: number): Promise<RepoResult<User | null>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT id, email, first_name, last_name, phone, role, organization,
            organisation_id, is_verified, created_at, updated_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id]
  )
  if (pgRes) {
    const row = pgRes.rows[0]
    if (!row) return { data: null, source: 'postgresql' }
    return {
      source: 'postgresql',
      data: {
        id: Number(row.id),
        email: String(row.email),
        first_name: String(row.first_name),
        last_name: String(row.last_name),
        phone: row.phone ? String(row.phone) : undefined,
        role: row.role as UserRole,
        organization: row.organization ? String(row.organization) : undefined,
        organisation_id: row.organisation_id ? Number(row.organisation_id) : undefined,
        is_verified: Boolean(row.is_verified),
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
      },
    }

  }

  const db = getMemoryDb()
  const user = db.users.find((u) => u.id === id) || null
  return { data: user ? { ...user } : null, source: 'memory-fallback' }
}

export async function markUserVerified(id: number): Promise<RepoResult<User | null>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `UPDATE users SET is_verified = TRUE, updated_at = NOW() WHERE id = $1
     RETURNING id, email, first_name, last_name, phone, role, organization,
               organisation_id, is_verified, created_at, updated_at`,
    [id]
  )
  if (pgRes) {
    const row = pgRes.rows[0]
    if (!row) return { source: 'postgresql', data: null }
    return {
      source: 'postgresql',
      data: {
        id: Number(row.id),
        email: String(row.email),
        first_name: String(row.first_name),
        last_name: String(row.last_name),
        phone: row.phone ? String(row.phone) : undefined,
        role: row.role as UserRole,
        organization: row.organization ? String(row.organization) : undefined,
        organisation_id: row.organisation_id ? Number(row.organisation_id) : undefined,
        is_verified: Boolean(row.is_verified),
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
      },
    }
  }
  const db = getMemoryDb()
  const user = db.users.find((u) => u.id === id)
  if (!user) return { source: 'memory-fallback', data: null }
  user.is_verified = true
  user.updated_at = nowIso()
  return { source: 'memory-fallback', data: { ...user } }
}

export async function listUsers(): Promise<RepoResult<User[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT id, email, first_name, last_name, phone, role, organization,
            organisation_id, is_verified, created_at, updated_at
     FROM users
     ORDER BY id ASC`
  )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((row) => ({
        id: Number(row.id),
        email: String(row.email),
        first_name: String(row.first_name),
        last_name: String(row.last_name),
        phone: row.phone ? String(row.phone) : undefined,
        role: row.role as UserRole,
        organization: row.organization ? String(row.organization) : undefined,
        organisation_id: row.organisation_id ? Number(row.organisation_id) : undefined,
        is_verified: Boolean(row.is_verified),
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
      })),
    }
  }

  return { data: getMemoryDb().users.map((u) => ({ ...u })), source: 'memory-fallback' }
}

export async function createUser(input: {
  email: string
  password_hash: string
  first_name: string
  last_name: string
  phone?: string
  role: UserRole
  organization?: string
  organisation_id?: number
  location?: string
}): Promise<RepoResult<User>> {
  const normalizedEmail = input.email.trim().toLowerCase()
  const txRow = await withPgTransaction(async (client) => {
    const pgRes = await client.query<Record<string, unknown>>(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, role, organization, organisation_id, is_verified)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, FALSE)
       RETURNING id, email, first_name, last_name, phone, role, organization, organisation_id, is_verified, created_at, updated_at`,
      [
        normalizedEmail,
        input.password_hash,
        input.first_name.trim(),
        input.last_name.trim(),
        input.phone || null,
        input.role,
        input.organization || null,
        input.organisation_id || null,
      ]
    )
    const row = pgRes.rows[0]
    if (!row) throw new Error('User insert returned no row')
    const userId = Number(row.id)
    if (input.role === 'farmer') {
      await client.query(
        `INSERT INTO farmer_profiles (user_id, business_name) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING`,
        [userId, `${input.first_name.trim()} ${input.last_name.trim()} Farm`]
      )
    } else if (input.role === 'buyer') {
      await client.query(
        `INSERT INTO buyer_profiles (user_id, business_name, business_type) VALUES ($1, $2, 'wholesaler') ON CONFLICT (user_id) DO NOTHING`,
        [userId, input.organization || `${input.first_name.trim()} ${input.last_name.trim()} Trading`]
      )
    }
    return row
  })
  if (txRow) {
    const row = txRow
    return {
      source: 'postgresql',
      data: {
        id: Number(row.id),
        email: String(row.email),
        first_name: String(row.first_name),
        last_name: String(row.last_name),
        phone: row.phone ? String(row.phone) : undefined,
        role: row.role as UserRole,
        organization: row.organization ? String(row.organization) : undefined,
        organisation_id: row.organisation_id ? Number(row.organisation_id) : undefined,
        is_verified: Boolean(row.is_verified),
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const ts = nowIso()
  const user: User = {
    id: nextId(db.users),
    email: normalizedEmail,
    password_hash: input.password_hash,
    first_name: input.first_name.trim(),
    last_name: input.last_name.trim(),
    phone: input.phone,
    role: input.role,
    organization: input.organization,
    organisation_id: input.organisation_id,
    location: input.location,
    is_verified: false,
    created_at: ts,
    updated_at: ts,
  }
  db.users.push(user)

  if (input.role === 'farmer') {
    db.farmer_profiles.push({
      id: nextId(db.farmer_profiles),
      user_id: user.id,
      business_name: `${user.first_name} ${user.last_name} Farm`,
      rating: 0,
      total_reviews: 0,
      created_at: ts,
      updated_at: ts,
    })
  } else if (input.role === 'buyer') {
    db.buyer_profiles.push({
      id: nextId(db.buyer_profiles),
      user_id: user.id,
      business_name: user.organization || `${user.first_name} ${user.last_name} Trading`,
      business_type: 'wholesaler',
      created_at: ts,
      updated_at: ts,
    })
  }

  return { data: { ...user }, source: 'memory-fallback' }
}

// ---------------------------------------------------------------------------
// 2. Farmer Profiles
// ---------------------------------------------------------------------------

export async function listFarmerProfiles(): Promise<RepoResult<FarmerProfileView[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT fp.*, u.first_name, u.last_name, u.email, u.phone, u.is_verified
     FROM farmer_profiles fp
     JOIN users u ON u.id = fp.user_id
     ORDER BY fp.id ASC`
  )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        user_id: Number(r.user_id),
        business_name: r.business_name ? String(r.business_name) : undefined,
        years_of_experience: r.years_of_experience != null ? Number(r.years_of_experience) : undefined,
        farming_methods: r.farming_methods ? String(r.farming_methods) : undefined,
        certifications: r.certifications ? String(r.certifications) : undefined,
        bio: r.bio ? String(r.bio) : undefined,
        profile_image_url: r.profile_image_url ? String(r.profile_image_url) : undefined,
        rating: toNum(r.rating, 0),
        total_reviews: toNum(r.total_reviews, 0),
        first_name: r.first_name ? String(r.first_name) : undefined,
        last_name: r.last_name ? String(r.last_name) : undefined,
        email: r.email ? String(r.email) : undefined,
        phone: r.phone ? String(r.phone) : undefined,
        is_verified: Boolean(r.is_verified),
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      })),
    }
  }

  const db = getMemoryDb()
  const rows = db.farmer_profiles.map((fp) => {
    const u = db.users.find((x) => x.id === fp.user_id)
    return {
      ...fp,
      first_name: u?.first_name,
      last_name: u?.last_name,
      email: u?.email,
      phone: u?.phone,
      is_verified: u?.is_verified,
    }
  })
  return { data: rows, source: 'memory-fallback' }
}

export async function getFarmerProfileByUserId(userId: number): Promise<RepoResult<FarmerProfile | null>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT * FROM farmer_profiles WHERE user_id = $1 LIMIT 1`,
    [userId]
  )
  if (pgRes) {
    const r = pgRes.rows[0]
    if (!r) return { data: null, source: 'postgresql' }
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        business_name: r.business_name ? String(r.business_name) : undefined,
        years_of_experience: r.years_of_experience != null ? Number(r.years_of_experience) : undefined,
        farming_methods: r.farming_methods ? String(r.farming_methods) : undefined,
        certifications: r.certifications ? String(r.certifications) : undefined,
        bio: r.bio ? String(r.bio) : undefined,
        profile_image_url: r.profile_image_url ? String(r.profile_image_url) : undefined,
        rating: toNum(r.rating, 0),
        total_reviews: toNum(r.total_reviews, 0),
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const fp = getMemoryDb().farmer_profiles.find((p) => p.user_id === userId) || null
  return { data: fp ? { ...fp } : null, source: 'memory-fallback' }
}

export async function upsertFarmerProfile(input: {
  user_id: number
  business_name?: string
  years_of_experience?: number
  farming_methods?: string
  certifications?: string
  bio?: string
  profile_image_url?: string
}): Promise<RepoResult<FarmerProfile>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO farmer_profiles (user_id, business_name, years_of_experience, farming_methods, certifications, bio, profile_image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (user_id) DO UPDATE SET
       business_name = COALESCE(EXCLUDED.business_name, farmer_profiles.business_name),
       years_of_experience = COALESCE(EXCLUDED.years_of_experience, farmer_profiles.years_of_experience),
       farming_methods = COALESCE(EXCLUDED.farming_methods, farmer_profiles.farming_methods),
       certifications = COALESCE(EXCLUDED.certifications, farmer_profiles.certifications),
       bio = COALESCE(EXCLUDED.bio, farmer_profiles.bio),
       profile_image_url = COALESCE(EXCLUDED.profile_image_url, farmer_profiles.profile_image_url),
       updated_at = NOW()
     RETURNING *`,
    [
      input.user_id,
      input.business_name || null,
      input.years_of_experience ?? null,
      input.farming_methods || null,
      input.certifications || null,
      input.bio || null,
      input.profile_image_url || null,
    ]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        business_name: r.business_name ? String(r.business_name) : undefined,
        years_of_experience: r.years_of_experience != null ? Number(r.years_of_experience) : undefined,
        farming_methods: r.farming_methods ? String(r.farming_methods) : undefined,
        certifications: r.certifications ? String(r.certifications) : undefined,
        bio: r.bio ? String(r.bio) : undefined,
        profile_image_url: r.profile_image_url ? String(r.profile_image_url) : undefined,
        rating: toNum(r.rating, 0),
        total_reviews: toNum(r.total_reviews, 0),
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const ts = nowIso()
  const existing = db.farmer_profiles.find((p) => p.user_id === input.user_id)
  if (existing) {
    if (input.business_name !== undefined) existing.business_name = input.business_name
    if (input.years_of_experience !== undefined) existing.years_of_experience = input.years_of_experience
    if (input.farming_methods !== undefined) existing.farming_methods = input.farming_methods
    if (input.certifications !== undefined) existing.certifications = input.certifications
    if (input.bio !== undefined) existing.bio = input.bio
    if (input.profile_image_url !== undefined) existing.profile_image_url = input.profile_image_url
    existing.updated_at = ts
    return { data: { ...existing }, source: 'memory-fallback' }
  }

  const created: FarmerProfile = {
    id: nextId(db.farmer_profiles),
    user_id: input.user_id,
    business_name: input.business_name,
    years_of_experience: input.years_of_experience,
    farming_methods: input.farming_methods,
    certifications: input.certifications,
    bio: input.bio,
    profile_image_url: input.profile_image_url,
    rating: 0,
    total_reviews: 0,
    created_at: ts,
    updated_at: ts,
  }
  db.farmer_profiles.push(created)
  return { data: { ...created }, source: 'memory-fallback' }
}

// ---------------------------------------------------------------------------
// 3. Buyer Profiles
// ---------------------------------------------------------------------------

export async function listBuyerProfiles(): Promise<RepoResult<BuyerProfileView[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT bp.*, u.first_name, u.last_name, u.email, u.phone, u.is_verified
     FROM buyer_profiles bp
     JOIN users u ON u.id = bp.user_id
     ORDER BY bp.id ASC`
  )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        user_id: Number(r.user_id),
        business_name: r.business_name ? String(r.business_name) : undefined,
        business_type: r.business_type as BuyerProfile['business_type'],
        company_size: r.company_size ? String(r.company_size) : undefined,
        preferred_categories: r.preferred_categories ? String(r.preferred_categories) : undefined,
        bio: r.bio ? String(r.bio) : undefined,
        profile_image_url: r.profile_image_url ? String(r.profile_image_url) : undefined,
        first_name: r.first_name ? String(r.first_name) : undefined,
        last_name: r.last_name ? String(r.last_name) : undefined,
        email: r.email ? String(r.email) : undefined,
        phone: r.phone ? String(r.phone) : undefined,
        is_verified: Boolean(r.is_verified),
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      })),
    }
  }

  const db = getMemoryDb()
  const rows = db.buyer_profiles.map((bp) => {
    const u = db.users.find((x) => x.id === bp.user_id)
    return {
      ...bp,
      first_name: u?.first_name,
      last_name: u?.last_name,
      email: u?.email,
      phone: u?.phone,
      is_verified: u?.is_verified,
    }
  })
  return { data: rows, source: 'memory-fallback' }
}

export async function getBuyerProfileByUserId(userId: number): Promise<RepoResult<BuyerProfile | null>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT * FROM buyer_profiles WHERE user_id = $1 LIMIT 1`,
    [userId]
  )
  if (pgRes) {
    const r = pgRes.rows[0]
    if (!r) return { data: null, source: 'postgresql' }
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        business_name: r.business_name ? String(r.business_name) : undefined,
        business_type: r.business_type as BuyerProfile['business_type'],
        company_size: r.company_size ? String(r.company_size) : undefined,
        preferred_categories: r.preferred_categories ? String(r.preferred_categories) : undefined,
        bio: r.bio ? String(r.bio) : undefined,
        profile_image_url: r.profile_image_url ? String(r.profile_image_url) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const bp = getMemoryDb().buyer_profiles.find((p) => p.user_id === userId) || null
  return { data: bp ? { ...bp } : null, source: 'memory-fallback' }
}

export async function upsertBuyerProfile(input: {
  user_id: number
  business_name?: string
  business_type?: BuyerProfile['business_type']
  company_size?: string
  preferred_categories?: string
  bio?: string
  profile_image_url?: string
}): Promise<RepoResult<BuyerProfile>> {
  const bType: BuyerProfile['business_type'] = input.business_type || 'wholesaler'
  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO buyer_profiles (user_id, business_name, business_type, company_size, preferred_categories, bio, profile_image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (user_id) DO UPDATE SET
       business_name = COALESCE(EXCLUDED.business_name, buyer_profiles.business_name),
       business_type = COALESCE(EXCLUDED.business_type, buyer_profiles.business_type),
       company_size = COALESCE(EXCLUDED.company_size, buyer_profiles.company_size),
       preferred_categories = COALESCE(EXCLUDED.preferred_categories, buyer_profiles.preferred_categories),
       bio = COALESCE(EXCLUDED.bio, buyer_profiles.bio),
       profile_image_url = COALESCE(EXCLUDED.profile_image_url, buyer_profiles.profile_image_url),
       updated_at = NOW()
     RETURNING *`,
    [
      input.user_id,
      input.business_name || null,
      bType,
      input.company_size || null,
      input.preferred_categories || null,
      input.bio || null,
      input.profile_image_url || null,
    ]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        business_name: r.business_name ? String(r.business_name) : undefined,
        business_type: r.business_type as BuyerProfile['business_type'],
        company_size: r.company_size ? String(r.company_size) : undefined,
        preferred_categories: r.preferred_categories ? String(r.preferred_categories) : undefined,
        bio: r.bio ? String(r.bio) : undefined,
        profile_image_url: r.profile_image_url ? String(r.profile_image_url) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const ts = nowIso()
  const existing = db.buyer_profiles.find((p) => p.user_id === input.user_id)
  if (existing) {
    if (input.business_name !== undefined) existing.business_name = input.business_name
    if (input.business_type !== undefined) existing.business_type = input.business_type
    if (input.company_size !== undefined) existing.company_size = input.company_size
    if (input.preferred_categories !== undefined) existing.preferred_categories = input.preferred_categories
    if (input.bio !== undefined) existing.bio = input.bio
    if (input.profile_image_url !== undefined) existing.profile_image_url = input.profile_image_url
    existing.updated_at = ts
    return { data: { ...existing }, source: 'memory-fallback' }
  }

  const created: BuyerProfile = {
    id: nextId(db.buyer_profiles),
    user_id: input.user_id,
    business_name: input.business_name,
    business_type: bType,
    company_size: input.company_size,
    preferred_categories: input.preferred_categories,
    bio: input.bio,
    profile_image_url: input.profile_image_url,
    created_at: ts,
    updated_at: ts,
  }
  db.buyer_profiles.push(created)
  return { data: { ...created }, source: 'memory-fallback' }
}

// ---------------------------------------------------------------------------
// 4. Organisations
// ---------------------------------------------------------------------------

export async function listOrganisations(orgType?: string): Promise<RepoResult<Organisation[]>> {
  const pgRes = orgType
    ? await pgQuery<Record<string, unknown>>(
        `SELECT o.*, l.district
         FROM organisations o
         LEFT JOIN locations l ON l.id = o.location_id
         WHERE LOWER(o.org_type) = LOWER($1)
         ORDER BY o.id ASC`,
        [orgType]
      )
    : await pgQuery<Record<string, unknown>>(
        `SELECT o.*, l.district
         FROM organisations o
         LEFT JOIN locations l ON l.id = o.location_id
         ORDER BY o.id ASC`
      )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        name: String(r.name),
        org_type: r.org_type as OrganisationType,
        registration_number: r.registration_number ? String(r.registration_number) : undefined,
        location_id: r.location_id != null ? Number(r.location_id) : undefined,
        district: r.district ? String(r.district) : undefined,
        owner_user_id: r.owner_user_id != null ? Number(r.owner_user_id) : undefined,
        contact_email: r.contact_email ? String(r.contact_email) : undefined,
        contact_phone: r.contact_phone ? String(r.contact_phone) : undefined,
        website: r.website ? String(r.website) : undefined,
        description: r.description ? String(r.description) : undefined,
        is_verified: Boolean(r.is_verified),
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      })),
    }
  }

  const db = getMemoryDb()
  let rows = db.organisations
  if (orgType) {
    rows = rows.filter((o) => o.org_type.toLowerCase() === orgType.toLowerCase())
  }
  return {
    source: 'memory-fallback',
    data: rows.map((o) => ({
      ...o,
      district: o.district || db.locations.find((l) => l.id === o.location_id)?.district,
    })),
  }
}

export async function createOrganisation(input: {
  name: string
  org_type: OrganisationType
  registration_number?: string
  location_id?: number
  district?: string
  owner_user_id?: number
  contact_email?: string
  contact_phone?: string
  website?: string
  description?: string
  is_verified?: boolean
}): Promise<RepoResult<Organisation>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO organisations (name, org_type, registration_number, location_id, owner_user_id, contact_email, contact_phone, website, description, is_verified)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      input.name.trim(),
      input.org_type,
      input.registration_number || null,
      input.location_id || null,
      input.owner_user_id || null,
      input.contact_email || null,
      input.contact_phone || null,
      input.website || null,
      input.description || null,
      Boolean(input.is_verified),
    ]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        name: String(r.name),
        org_type: r.org_type as OrganisationType,
        registration_number: r.registration_number ? String(r.registration_number) : undefined,
        location_id: r.location_id != null ? Number(r.location_id) : undefined,
        district: input.district,
        owner_user_id: r.owner_user_id != null ? Number(r.owner_user_id) : undefined,
        contact_email: r.contact_email ? String(r.contact_email) : undefined,
        contact_phone: r.contact_phone ? String(r.contact_phone) : undefined,
        website: r.website ? String(r.website) : undefined,
        description: r.description ? String(r.description) : undefined,
        is_verified: Boolean(r.is_verified),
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
  const created: Organisation = {
    id: nextId(db.organisations),
    name: input.name.trim(),
    org_type: input.org_type,
    registration_number: input.registration_number,
    location_id: loc?.id,
    district: loc?.district || input.district,
    owner_user_id: input.owner_user_id,
    contact_email: input.contact_email,
    contact_phone: input.contact_phone,
    website: input.website,
    description: input.description,
    is_verified: Boolean(input.is_verified),
    created_at: ts,
    updated_at: ts,
  }
  db.organisations.push(created)
  return { data: { ...created }, source: 'memory-fallback' }
}

// ---------------------------------------------------------------------------
// 5. Locations
// ---------------------------------------------------------------------------

export async function listLocations(region?: string): Promise<RepoResult<Location[]>> {
  const pgRes = region
    ? await pgQuery<Record<string, unknown>>(
        `SELECT * FROM locations WHERE LOWER(region) = LOWER($1) ORDER BY district ASC`,
        [region]
      )
    : await pgQuery<Record<string, unknown>>(`SELECT * FROM locations ORDER BY region ASC, district ASC`)
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        country: String(r.country),
        region: String(r.region),
        district: String(r.district),
        address: r.address ? String(r.address) : undefined,
        latitude: r.latitude != null ? Number(r.latitude) : undefined,
        longitude: r.longitude != null ? Number(r.longitude) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      })),
    }
  }

  let rows = getMemoryDb().locations
  if (region) {
    rows = rows.filter((l) => l.region.toLowerCase() === region.toLowerCase())
  }
  return { data: rows.map((l) => ({ ...l })), source: 'memory-fallback' }
}

export async function createLocation(input: {
  country?: string
  region: string
  district: string
  address?: string
  latitude?: number
  longitude?: number
}): Promise<RepoResult<Location>> {
  const country = input.country?.trim() || 'Uganda'
  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO locations (country, region, district, address, latitude, longitude)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      country,
      input.region.trim(),
      input.district.trim(),
      input.address || null,
      input.latitude ?? null,
      input.longitude ?? null,
    ]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        country: String(r.country),
        region: String(r.region),
        district: String(r.district),
        address: r.address ? String(r.address) : undefined,
        latitude: r.latitude != null ? Number(r.latitude) : undefined,
        longitude: r.longitude != null ? Number(r.longitude) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const ts = nowIso()
  const created: Location = {
    id: nextId(db.locations),
    country,
    region: input.region.trim(),
    district: input.district.trim(),
    address: input.address,
    latitude: input.latitude,
    longitude: input.longitude,
    created_at: ts,
    updated_at: ts,
  }
  db.locations.push(created)
  return { data: { ...created }, source: 'memory-fallback' }
}

// ---------------------------------------------------------------------------
// 6. Farms
// ---------------------------------------------------------------------------

export async function listFarms(filterUserId?: number): Promise<RepoResult<Farm[]>> {
  const pgRes =
    filterUserId != null
      ? await pgQuery<Record<string, unknown>>(
          `SELECT f.*, l.district, CONCAT(u.first_name, ' ', u.last_name) AS owner_name
           FROM farms f
           JOIN locations l ON l.id = f.location_id
           JOIN users u ON u.id = f.user_id
           WHERE f.user_id = $1
           ORDER BY f.id ASC`,
          [filterUserId]
        )
      : await pgQuery<Record<string, unknown>>(
          `SELECT f.*, l.district, CONCAT(u.first_name, ' ', u.last_name) AS owner_name
           FROM farms f
           JOIN locations l ON l.id = f.location_id
           JOIN users u ON u.id = f.user_id
           ORDER BY f.id ASC`
        )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        user_id: Number(r.user_id),
        owner_name: r.owner_name ? String(r.owner_name) : undefined,
        location_id: Number(r.location_id),
        district: r.district ? String(r.district) : undefined,
        name: String(r.name),
        description: r.description ? String(r.description) : undefined,
        total_area_ha: r.total_area_ha != null ? Number(r.total_area_ha) : undefined,
        certification_info: r.certification_info ? String(r.certification_info) : undefined,
        image_url: r.image_url ? String(r.image_url) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      })),
    }
  }

  const db = getMemoryDb()
  const rows = filterUserId != null ? db.farms.filter((f) => f.user_id === filterUserId) : db.farms
  return {
    source: 'memory-fallback',
    data: rows.map((f) => {
      const u = db.users.find((x) => x.id === f.user_id)
      const loc = db.locations.find((l) => l.id === f.location_id)
      return {
        ...f,
        owner_name: u ? `${u.first_name} ${u.last_name}` : f.owner_name,
        district: loc?.district || f.district,
      }
    }),
  }
}

export async function getFarmById(id: number): Promise<RepoResult<Farm | null>> {
  const res = await listFarms()
  return { source: res.source, data: res.data.find((f) => f.id === id) || null }
}

export async function createFarm(input: {
  user_id: number
  location_id: number
  name: string
  description?: string
  total_area_ha?: number
  certification_info?: string
  image_url?: string
}): Promise<RepoResult<Farm>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO farms (user_id, location_id, name, description, total_area_ha, certification_info, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      input.user_id,
      input.location_id,
      input.name.trim(),
      input.description || null,
      input.total_area_ha ?? null,
      input.certification_info || null,
      input.image_url || '/images/hero-farmer.jpg',
    ]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        location_id: Number(r.location_id),
        name: String(r.name),
        description: r.description ? String(r.description) : undefined,
        total_area_ha: r.total_area_ha != null ? Number(r.total_area_ha) : undefined,
        certification_info: r.certification_info ? String(r.certification_info) : undefined,
        image_url: r.image_url ? String(r.image_url) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const ts = nowIso()
  const loc = db.locations.find((l) => l.id === input.location_id)
  const owner = db.users.find((u) => u.id === input.user_id)
  const created: Farm = {
    id: nextId(db.farms),
    user_id: input.user_id,
    owner_name: owner ? `${owner.first_name} ${owner.last_name}` : undefined,
    location_id: input.location_id,
    district: loc?.district,
    name: input.name.trim(),
    description: input.description,
    total_area_ha: input.total_area_ha,
    certification_info: input.certification_info,
    image_url: input.image_url || '/images/hero-farmer.jpg',
    created_at: ts,
    updated_at: ts,
  }
  db.farms.push(created)
  return { data: { ...created }, source: 'memory-fallback' }
}

export async function updateFarm(
  id: number,
  patch: Partial<Pick<Farm, 'name' | 'description' | 'location_id' | 'total_area_ha' | 'certification_info' | 'image_url'>>
): Promise<RepoResult<Farm | null>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `UPDATE farms
     SET name = COALESCE($2, name),
         description = COALESCE($3, description),
         location_id = COALESCE($4, location_id),
         total_area_ha = COALESCE($5, total_area_ha),
         certification_info = COALESCE($6, certification_info),
         image_url = COALESCE($7, image_url),
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [
      id,
      patch.name ?? null,
      patch.description ?? null,
      patch.location_id ?? null,
      patch.total_area_ha ?? null,
      patch.certification_info ?? null,
      patch.image_url ?? null,
    ]
  )
  if (pgRes) {
    const r = pgRes.rows[0]
    if (!r) return { source: 'postgresql', data: null }
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        location_id: Number(r.location_id),
        name: String(r.name),
        description: r.description ? String(r.description) : undefined,
        total_area_ha: r.total_area_ha != null ? Number(r.total_area_ha) : undefined,
        certification_info: r.certification_info ? String(r.certification_info) : undefined,
        image_url: r.image_url ? String(r.image_url) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const farm = db.farms.find((f) => f.id === id)
  if (!farm) return { source: 'memory-fallback', data: null }
  if (patch.name !== undefined) farm.name = patch.name.trim()
  if (patch.description !== undefined) farm.description = patch.description
  if (patch.location_id !== undefined) {
    farm.location_id = patch.location_id
    farm.district = db.locations.find((l) => l.id === patch.location_id)?.district
  }
  if (patch.total_area_ha !== undefined) farm.total_area_ha = patch.total_area_ha
  if (patch.certification_info !== undefined) farm.certification_info = patch.certification_info
  if (patch.image_url !== undefined) farm.image_url = patch.image_url
  farm.updated_at = nowIso()
  return { source: 'memory-fallback', data: { ...farm } }
}

export async function deleteFarm(id: number): Promise<RepoResult<boolean>> {
  const pgRes = await pgQuery(`DELETE FROM farms WHERE id = $1`, [id])
  if (pgRes) {
    return { source: 'postgresql', data: (pgRes.rowCount || 0) > 0 }
  }
  const db = getMemoryDb()
  const idx = db.farms.findIndex((f) => f.id === id)
  if (idx === -1) return { source: 'memory-fallback', data: false }
  db.farms.splice(idx, 1)
  db.farm_crops = db.farm_crops.filter((fc) => fc.farm_id !== id)
  return { source: 'memory-fallback', data: true }
}

// ---------------------------------------------------------------------------
// 7. Crops & Farm Crops
// ---------------------------------------------------------------------------

export async function listCropCategories(): Promise<RepoResult<CropCategoryRecord[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(`SELECT * FROM crop_categories ORDER BY id ASC`)
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        slug: String(r.slug),
        name: String(r.name),
        short_name: String(r.short_name),
        emoji: r.emoji ? String(r.emoji) : '',
        priority_tier: r.priority_tier as 'high_priority' | 'expansion',
        market_segment: r.market_segment ? String(r.market_segment) : '',
      })),
    }
  }
  return { source: 'memory-fallback', data: [...getMemoryDb().crop_categories] }
}

export async function listCrops(filters?: { category?: string; search?: string }): Promise<RepoResult<Crop[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT c.*, cc.name AS category_name
     FROM crops c
     JOIN crop_categories cc ON cc.id = c.category_id
     ORDER BY c.id ASC`
  )
  let rows: Crop[]
  let source: DataSourceMode
  if (pgRes) {
    source = 'postgresql'
    rows = pgRes.rows.map((r) => ({
      id: Number(r.id),
      category_id: Number(r.category_id),
      name: String(r.name),
      category: String(r.category_name),
      description: r.description ? String(r.description) : undefined,
      growing_season: r.growing_season ? String(r.growing_season) : undefined,
      typical_yield_per_ha: r.typical_yield_per_ha != null ? Number(r.typical_yield_per_ha) : undefined,
      typical_yield_per_hectare: r.typical_yield_per_ha != null ? Number(r.typical_yield_per_ha) : undefined,
      image_url: r.image_url ? String(r.image_url) : undefined,
      created_at: toIso(r.created_at),
      updated_at: toIso(r.updated_at),
    }))
  } else {
    source = 'memory-fallback'
    rows = getMemoryDb().crops.map((c) => ({ ...c }))
  }

  if (filters?.category && filters.category !== 'All') {
    const q = filters.category.toLowerCase()
    rows = rows.filter((c) => c.category.toLowerCase().includes(q))
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase()
    rows = rows.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
    )
  }

  return { data: rows, source }
}

export async function createCrop(input: {
  name: string
  category?: string
  category_id?: number
  description?: string
  growing_season?: string
  typical_yield_per_ha?: number
  image_url?: string
}): Promise<RepoResult<Crop>> {
  const db = getMemoryDb()
  const resolvedCategoryName = input.category || getCategoryForCrop(input.name)
  const resolvedCat =
    (input.category_id && db.crop_categories.find((c) => c.id === input.category_id)) ||
    db.crop_categories.find((c) => c.name.toLowerCase() === resolvedCategoryName.toLowerCase()) ||
    db.crop_categories[0]

  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO crops (category_id, name, description, growing_season, typical_yield_per_ha, image_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      input.category_id || resolvedCat.id,
      input.name.trim(),
      input.description || null,
      input.growing_season || null,
      input.typical_yield_per_ha ?? null,
      input.image_url || getCropImage(input.name),
    ]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        category_id: Number(r.category_id),
        name: String(r.name),
        category: resolvedCat.name,
        description: r.description ? String(r.description) : undefined,
        growing_season: r.growing_season ? String(r.growing_season) : undefined,
        typical_yield_per_ha: r.typical_yield_per_ha != null ? Number(r.typical_yield_per_ha) : undefined,
        typical_yield_per_hectare: r.typical_yield_per_ha != null ? Number(r.typical_yield_per_ha) : undefined,
        image_url: r.image_url ? String(r.image_url) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const ts = nowIso()
  const created: Crop = {
    id: nextId(db.crops),
    category_id: resolvedCat.id,
    name: input.name.trim(),
    category: resolvedCat.name,
    description: input.description,
    growing_season: input.growing_season,
    typical_yield_per_ha: input.typical_yield_per_ha,
    typical_yield_per_hectare: input.typical_yield_per_ha,
    image_url: input.image_url || getCropImage(input.name),
    created_at: ts,
    updated_at: ts,
  }
  db.crops.push(created)
  return { data: { ...created }, source: 'memory-fallback' }
}

export async function listFarmCrops(farmId?: number): Promise<RepoResult<FarmCrop[]>> {
  const pgRes =
    farmId != null
      ? await pgQuery<Record<string, unknown>>(
          `SELECT fc.*, f.name AS farm_name, c.name AS crop_name
           FROM farm_crops fc
           JOIN farms f ON f.id = fc.farm_id
           JOIN crops c ON c.id = fc.crop_id
           WHERE fc.farm_id = $1
           ORDER BY fc.id ASC`,
          [farmId]
        )
      : await pgQuery<Record<string, unknown>>(
          `SELECT fc.*, f.name AS farm_name, c.name AS crop_name
           FROM farm_crops fc
           JOIN farms f ON f.id = fc.farm_id
           JOIN crops c ON c.id = fc.crop_id
           ORDER BY fc.id ASC`
        )
  if (pgRes) {
    return {
      source: 'postgresql',
      data: pgRes.rows.map((r) => ({
        id: Number(r.id),
        farm_id: Number(r.farm_id),
        farm_name: r.farm_name ? String(r.farm_name) : undefined,
        crop_id: Number(r.crop_id),
        crop_name: r.crop_name ? String(r.crop_name) : undefined,
        variety: r.variety ? String(r.variety) : undefined,
        area_planted: r.area_planted != null ? Number(r.area_planted) : undefined,
        planting_date: r.planting_date ? String(r.planting_date) : undefined,
        expected_harvest_date: r.expected_harvest_date ? String(r.expected_harvest_date) : undefined,
        current_status: r.current_status as FarmCropStatus,
        health_pct: r.health_pct != null ? Number(r.health_pct) : undefined,
        moisture_pct: r.moisture_pct != null ? Number(r.moisture_pct) : undefined,
        estimated_yield: r.estimated_yield != null ? Number(r.estimated_yield) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      })),
    }
  }

  const db = getMemoryDb()
  const rows = farmId != null ? db.farm_crops.filter((fc) => fc.farm_id === farmId) : db.farm_crops
  return {
    source: 'memory-fallback',
    data: rows.map((fc) => ({
      ...fc,
      farm_name: db.farms.find((f) => f.id === fc.farm_id)?.name || fc.farm_name,
      crop_name: db.crops.find((c) => c.id === fc.crop_id)?.name || fc.crop_name,
    })),
  }
}

export async function createFarmCrop(input: {
  farm_id: number
  crop_id: number
  variety?: string
  area_planted?: number
  planting_date?: string
  expected_harvest_date?: string
  current_status?: FarmCropStatus
  estimated_yield?: number
}): Promise<RepoResult<FarmCrop>> {
  const status: FarmCropStatus = input.current_status || 'planted'
  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO farm_crops (farm_id, crop_id, variety, area_planted, planting_date, expected_harvest_date, current_status, estimated_yield)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      input.farm_id,
      input.crop_id,
      input.variety || null,
      input.area_planted ?? null,
      input.planting_date || null,
      input.expected_harvest_date || null,
      status,
      input.estimated_yield ?? null,
    ]
  )
  if (pgRes && pgRes.rows[0]) {
    const r = pgRes.rows[0]
    return {
      source: 'postgresql',
      data: {
        id: Number(r.id),
        farm_id: Number(r.farm_id),
        crop_id: Number(r.crop_id),
        variety: r.variety ? String(r.variety) : undefined,
        area_planted: r.area_planted != null ? Number(r.area_planted) : undefined,
        planting_date: r.planting_date ? String(r.planting_date) : undefined,
        expected_harvest_date: r.expected_harvest_date ? String(r.expected_harvest_date) : undefined,
        current_status: r.current_status as FarmCropStatus,
        health_pct: r.health_pct != null ? Number(r.health_pct) : undefined,
        moisture_pct: r.moisture_pct != null ? Number(r.moisture_pct) : undefined,
        estimated_yield: r.estimated_yield != null ? Number(r.estimated_yield) : undefined,
        created_at: toIso(r.created_at),
        updated_at: toIso(r.updated_at),
      },
    }
  }

  const db = getMemoryDb()
  const ts = nowIso()
  const created: FarmCrop = {
    id: nextId(db.farm_crops),
    farm_id: input.farm_id,
    farm_name: db.farms.find((f) => f.id === input.farm_id)?.name,
    crop_id: input.crop_id,
    crop_name: db.crops.find((c) => c.id === input.crop_id)?.name,
    variety: input.variety,
    area_planted: input.area_planted,
    planting_date: input.planting_date,
    expected_harvest_date: input.expected_harvest_date,
    current_status: status,
    health_pct: 90,
    moisture_pct: 65,
    estimated_yield: input.estimated_yield,
    created_at: ts,
    updated_at: ts,
  }
  db.farm_crops.push(created)
  return { data: { ...created }, source: 'memory-fallback' }
}

// ---------------------------------------------------------------------------
// 8. Produce Listings
// ---------------------------------------------------------------------------

export interface ListingFilters {
  category?: string
  district?: string
  search?: string
  product_form?: string
  farming_method?: string
  min_price?: number
  max_price?: number
  include_inactive?: boolean
}

function mapPgListing(r: Record<string, unknown>): ProduceListing {
  return {
    id: Number(r.id),
    farmer_profile_id: Number(r.farmer_profile_id),
    farm_crop_id: toNum(r.farm_crop_id, 0),
    location_id: r.location_id != null ? Number(r.location_id) : undefined,
    title: String(r.title),
    category: r.category ? String(r.category) : getCategoryForCrop(String(r.title)),
    farmer_name: r.farmer_name ? String(r.farmer_name) : undefined,
    district: r.district ? String(r.district) : undefined,
    description: r.description ? String(r.description) : undefined,
    available_quantity: toNum(r.available_quantity),
    unit: String(r.unit || 'kg'),
    price_per_unit: toNum(r.price_per_unit),
    currency: String(r.currency || 'UGX'),
    min_order_quantity: r.min_order_quantity != null ? Number(r.min_order_quantity) : undefined,
    is_negotiable: Boolean(r.is_negotiable),
    harvest_date: r.harvest_date ? String(r.harvest_date) : undefined,
    quality_grade: r.quality_grade ? String(r.quality_grade) : undefined,
    farming_method: r.farming_method === 'Organic' ? 'Organic' : 'Conventional',
    is_method_verified: Boolean(r.is_method_verified),
    product_form:
      r.product_form === 'Dried' || r.product_form === 'Processed' ? r.product_form : 'Fresh',
    images: typeof r.images === 'string' ? r.images : JSON.stringify(r.images || []),
    is_active: Boolean(r.is_active),
    views_count: toNum(r.views_count, 0),
    created_at: toIso(r.created_at),
    updated_at: toIso(r.updated_at),
  }
}

export async function listListings(filters: ListingFilters = {}): Promise<RepoResult<ProduceListing[]>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT pl.*,
            l.district,
            CONCAT(u.first_name, ' ', u.last_name) AS farmer_name,
            cc.name AS category
     FROM produce_listings pl
     JOIN farmer_profiles fp ON fp.id = pl.farmer_profile_id
     JOIN users u ON u.id = fp.user_id
     LEFT JOIN locations l ON l.id = pl.location_id
     LEFT JOIN farm_crops fc ON fc.id = pl.farm_crop_id
     LEFT JOIN crops c ON c.id = fc.crop_id
     LEFT JOIN crop_categories cc ON cc.id = c.category_id
     ORDER BY pl.id DESC`
  )

  let rows: ProduceListing[]
  let source: DataSourceMode
  if (pgRes) {
    source = 'postgresql'
    rows = pgRes.rows.map(mapPgListing)
  } else {
    source = 'memory-fallback'
    rows = getMemoryDb().produce_listings.map((p) => ({ ...p }))
  }

  if (!filters.include_inactive) {
    rows = rows.filter((p) => p.is_active)
  }
  if (filters.category && filters.category !== 'All' && filters.category !== 'All produce') {
    const q = filters.category.toLowerCase()
    rows = rows.filter((p) => (p.category || '').toLowerCase() === q)
  }
  if (filters.district && filters.district !== 'All Districts') {
    const q = filters.district.toLowerCase()
    rows = rows.filter((p) => (p.district || '').toLowerCase() === q)
  }
  if (filters.product_form && filters.product_form !== 'All') {
    rows = rows.filter((p) => (p.product_form || '').toLowerCase() === filters.product_form!.toLowerCase())
  }
  if (filters.farming_method && filters.farming_method !== 'All') {
    rows = rows.filter((p) => (p.farming_method || '').toLowerCase() === filters.farming_method!.toLowerCase())
  }
  if (filters.min_price != null && Number.isFinite(filters.min_price)) {
    rows = rows.filter((p) => p.price_per_unit >= filters.min_price!)
  }
  if (filters.max_price != null && Number.isFinite(filters.max_price)) {
    rows = rows.filter((p) => p.price_per_unit <= filters.max_price!)
  }
  if (filters.search) {
    const q = filters.search.toLowerCase()
    rows = rows.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.district || '').toLowerCase().includes(q) ||
        (p.farmer_name || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
    )
  }

  return { data: rows, source }
}

export async function getListingById(
  id: number,
  incrementView = false
): Promise<RepoResult<(ProduceListing & { owner_user_id?: number }) | null>> {
  if (incrementView) {
    await pgQuery(`UPDATE produce_listings SET views_count = views_count + 1 WHERE id = $1`, [id])
  }
  const pgRes = await pgQuery<Record<string, unknown>>(
    `SELECT pl.*,
            fp.user_id AS owner_user_id,
            l.district,
            CONCAT(u.first_name, ' ', u.last_name) AS farmer_name,
            cc.name AS category
     FROM produce_listings pl
     JOIN farmer_profiles fp ON fp.id = pl.farmer_profile_id
     JOIN users u ON u.id = fp.user_id
     LEFT JOIN locations l ON l.id = pl.location_id
     LEFT JOIN farm_crops fc ON fc.id = pl.farm_crop_id
     LEFT JOIN crops c ON c.id = fc.crop_id
     LEFT JOIN crop_categories cc ON cc.id = c.category_id
     WHERE pl.id = $1
     LIMIT 1`,
    [id]
  )
  if (pgRes) {
    const r = pgRes.rows[0]
    if (!r) return { source: 'postgresql', data: null }
    return {
      source: 'postgresql',
      data: { ...mapPgListing(r), owner_user_id: Number(r.owner_user_id) },
    }
  }

  const db = getMemoryDb()
  const listing = db.produce_listings.find((p) => p.id === id)
  if (!listing) return { source: 'memory-fallback', data: null }
  if (incrementView) listing.views_count += 1
  const owner = db.farmer_profiles.find((fp) => fp.id === listing.farmer_profile_id)
  return {
    source: 'memory-fallback',
    data: { ...listing, owner_user_id: owner?.user_id },
  }
}

export async function createListing(input: {
  farmer_profile_id: number
  farm_crop_id?: number
  location_id?: number
  district?: string
  farmer_name?: string
  category?: string
  title: string
  description?: string
  available_quantity: number
  unit: string
  price_per_unit: number
  min_order_quantity?: number
  is_negotiable?: boolean
  harvest_date?: string
  quality_grade?: string
  farming_method?: 'Organic' | 'Conventional'
  is_method_verified?: boolean
  product_form?: 'Fresh' | 'Dried' | 'Processed'
  images?: string[]
}): Promise<RepoResult<ProduceListing>> {
  const db = getMemoryDb()
  const imageList =
    Array.isArray(input.images) && input.images.length > 0 ? input.images : [getCropImage(input.title)]
  const farming_method: 'Organic' | 'Conventional' =
    input.farming_method === 'Organic' ? 'Organic' : 'Conventional'
  const product_form: 'Fresh' | 'Dried' | 'Processed' =
    input.product_form === 'Dried' || input.product_form === 'Processed'
      ? input.product_form
      : 'Fresh'
  const loc =
    (input.location_id && db.locations.find((l) => l.id === input.location_id)) ||
    (input.district && db.locations.find((l) => l.district.toLowerCase() === input.district!.toLowerCase())) ||
    undefined

  const pgRes = await pgQuery<Record<string, unknown>>(
    `INSERT INTO produce_listings (
       farmer_profile_id, farm_crop_id, location_id, title, description,
       available_quantity, unit, price_per_unit, currency, min_order_quantity,
       is_negotiable, harvest_date, quality_grade, product_form, farming_method,
       is_method_verified, images, is_active
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'UGX',$9,$10,$11,$12,$13,$14,$15,$16::jsonb,TRUE)
     RETURNING *`,
    [
      input.farmer_profile_id,
      input.farm_crop_id || null,
      loc?.id || input.location_id || null,
      input.title.trim(),
      input.description || null,
      input.available_quantity,
      input.unit.toLowerCase(),
      input.price_per_unit,
      input.min_order_quantity ?? 10,
      input.is_negotiable ?? true,
      input.harvest_date || null,
      input.quality_grade || 'A',
      product_form,
      farming_method,
      Boolean(input.is_method_verified),
      JSON.stringify(imageList),
    ]
  )
  if (pgRes && pgRes.rows[0]) {
    const mapped = mapPgListing(pgRes.rows[0])
    mapped.district = loc?.district || input.district
    mapped.farmer_name = input.farmer_name
    mapped.category = input.category || getCategoryForCrop(input.title)
    return { source: 'postgresql', data: mapped }
  }

  const ts = nowIso()
  const created: ProduceListing = {
    id: nextId(db.produce_listings),
    farmer_profile_id: input.farmer_profile_id,
    farm_crop_id: input.farm_crop_id ?? 1,
    location_id: loc?.id,
    title: input.title.trim(),
    category: input.category || getCategoryForCrop(input.title),
    farmer_name: input.farmer_name || 'Farmer',
    district: loc?.district || input.district || 'Mbale',
    description: input.description || '',
    available_quantity: input.available_quantity,
    unit: input.unit.toLowerCase(),
    price_per_unit: input.price_per_unit,
    currency: 'UGX',
    min_order_quantity: input.min_order_quantity ?? 10,
    is_negotiable: input.is_negotiable ?? true,
    harvest_date: input.harvest_date || ts.split('T')[0],
    quality_grade: input.quality_grade || 'A',
    farming_method,
    is_method_verified: Boolean(input.is_method_verified),
    product_form,
    rating: 0,
    reviews_count: 0,
    images: JSON.stringify(imageList),
    is_active: true,
    views_count: 0,
    created_at: ts,
    updated_at: ts,
  }
  db.produce_listings.unshift(created)
  return { source: 'memory-fallback', data: { ...created } }
}

export async function updateListing(
  id: number,
  patch: Partial<{
    title: string
    description: string
    available_quantity: number
    unit: string
    price_per_unit: number
    min_order_quantity: number
    is_negotiable: boolean
    harvest_date: string
    quality_grade: string
    product_form: 'Fresh' | 'Dried' | 'Processed'
    farming_method: 'Organic' | 'Conventional'
    is_method_verified: boolean
    is_active: boolean
    district: string
    location_id: number
  }>
): Promise<RepoResult<ProduceListing | null>> {
  const pgRes = await pgQuery<Record<string, unknown>>(
    `UPDATE produce_listings
     SET title = COALESCE($2, title),
         description = COALESCE($3, description),
         available_quantity = COALESCE($4, available_quantity),
         unit = COALESCE($5, unit),
         price_per_unit = COALESCE($6, price_per_unit),
         min_order_quantity = COALESCE($7, min_order_quantity),
         is_negotiable = COALESCE($8, is_negotiable),
         harvest_date = COALESCE($9, harvest_date),
         quality_grade = COALESCE($10, quality_grade),
         product_form = COALESCE($11, product_form),
         farming_method = COALESCE($12, farming_method),
         is_method_verified = COALESCE($13, is_method_verified),
         is_active = COALESCE($14, is_active),
         location_id = COALESCE($15, location_id),
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [
      id,
      patch.title ?? null,
      patch.description ?? null,
      patch.available_quantity ?? null,
      patch.unit ?? null,
      patch.price_per_unit ?? null,
      patch.min_order_quantity ?? null,
      patch.is_negotiable ?? null,
      patch.harvest_date ?? null,
      patch.quality_grade ?? null,
      patch.product_form ?? null,
      patch.farming_method ?? null,
      patch.is_method_verified ?? null,
      patch.is_active ?? null,
      patch.location_id ?? null,
    ]
  )
  if (pgRes) {
    const r = pgRes.rows[0]
    if (!r) return { source: 'postgresql', data: null }
    return { source: 'postgresql', data: mapPgListing(r) }
  }

  const db = getMemoryDb()
  const target = db.produce_listings.find((p) => p.id === id)
  if (!target) return { source: 'memory-fallback', data: null }
  if (patch.title !== undefined) target.title = patch.title.trim()
  if (patch.description !== undefined) target.description = patch.description
  if (patch.available_quantity !== undefined) target.available_quantity = patch.available_quantity
  if (patch.unit !== undefined) target.unit = patch.unit.toLowerCase()
  if (patch.price_per_unit !== undefined) target.price_per_unit = patch.price_per_unit
  if (patch.min_order_quantity !== undefined) target.min_order_quantity = patch.min_order_quantity
  if (patch.is_negotiable !== undefined) target.is_negotiable = patch.is_negotiable
  if (patch.harvest_date !== undefined) target.harvest_date = patch.harvest_date
  if (patch.quality_grade !== undefined) target.quality_grade = patch.quality_grade
  if (patch.product_form !== undefined) target.product_form = patch.product_form
  if (patch.farming_method !== undefined) target.farming_method = patch.farming_method
  if (patch.is_method_verified !== undefined) target.is_method_verified = patch.is_method_verified
  if (patch.is_active !== undefined) target.is_active = patch.is_active
  if (patch.location_id !== undefined) {
    target.location_id = patch.location_id
    target.district = db.locations.find((l) => l.id === patch.location_id)?.district
  } else if (patch.district !== undefined) {
    target.district = patch.district
    target.location_id = db.locations.find((l) => l.district.toLowerCase() === patch.district!.toLowerCase())?.id
  }
  target.updated_at = nowIso()
  return { source: 'memory-fallback', data: { ...target } }
}

export async function deleteListing(id: number): Promise<RepoResult<boolean>> {
  const pgRes = await pgQuery(`DELETE FROM produce_listings WHERE id = $1`, [id])
  if (pgRes) {
    return { source: 'postgresql', data: (pgRes.rowCount || 0) > 0 }
  }
  const db = getMemoryDb()
  const idx = db.produce_listings.findIndex((p) => p.id === id)
  if (idx === -1) return { source: 'memory-fallback', data: false }
  db.produce_listings.splice(idx, 1)
  return { source: 'memory-fallback', data: true }
}
