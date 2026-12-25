import { DEMO_USERS, MARKETPLACE_PRODUCTS, CROP_CATEGORIES_META } from '@/lib/mock-data'
import type {
  User,
  FarmerProfile,
  BuyerProfile,
  Organisation,
  Location,
  Crop,
  Farm,
  FarmCrop,
  ProduceListing,
} from '@/types'

export interface CropCategoryRecord {
  id: number
  slug: string
  name: string
  short_name: string
  emoji: string
  priority_tier: 'high_priority' | 'expansion'
  market_segment: string
}

export interface MemoryDatabase {
  users: User[]
  farmer_profiles: FarmerProfile[]
  buyer_profiles: BuyerProfile[]
  organisations: Organisation[]
  locations: Location[]
  crop_categories: CropCategoryRecord[]
  crops: Crop[]
  farms: Farm[]
  farm_crops: FarmCrop[]
  produce_listings: ProduceListing[]
}

const NOW = '2026-12-20T08:00:00.000Z'

function createInitialStore(): MemoryDatabase {
  const locations: Location[] = [
    { id: 1, country: 'Uganda', region: 'Eastern', district: 'Mbale', latitude: 1.0821, longitude: 34.175, created_at: NOW, updated_at: NOW },
    { id: 2, country: 'Uganda', region: 'Eastern', district: 'Jinja', latitude: 0.4479, longitude: 33.2026, created_at: NOW, updated_at: NOW },
    { id: 3, country: 'Uganda', region: 'Eastern', district: 'Iganga', latitude: 0.6092, longitude: 33.4686, created_at: NOW, updated_at: NOW },
    { id: 4, country: 'Uganda', region: 'Eastern', district: 'Bugiri', latitude: 0.5714, longitude: 33.7417, created_at: NOW, updated_at: NOW },
    { id: 5, country: 'Uganda', region: 'Eastern', district: 'Tororo', latitude: 0.6928, longitude: 34.1809, created_at: NOW, updated_at: NOW },
    { id: 6, country: 'Uganda', region: 'Eastern', district: 'Busia', latitude: 0.4608, longitude: 34.0922, created_at: NOW, updated_at: NOW },
    { id: 7, country: 'Uganda', region: 'Eastern', district: 'Soroti', latitude: 1.7146, longitude: 33.6111, created_at: NOW, updated_at: NOW },
    { id: 8, country: 'Uganda', region: 'Eastern', district: 'Kapchorwa', latitude: 1.4009, longitude: 34.4504, created_at: NOW, updated_at: NOW },
    { id: 9, country: 'Uganda', region: 'Eastern', district: 'Sironko', latitude: 1.2313, longitude: 34.2477, created_at: NOW, updated_at: NOW },
    { id: 10, country: 'Uganda', region: 'Eastern', district: 'Bududa', latitude: 1.0005, longitude: 34.3316, created_at: NOW, updated_at: NOW },
    { id: 11, country: 'Uganda', region: 'Central', district: 'Kampala', latitude: 0.3476, longitude: 32.5825, created_at: NOW, updated_at: NOW },
  ]

  const organisations: Organisation[] = [
    {
      id: 1,
      name: 'AgriGrow Uganda Foundation',
      org_type: 'ngo',
      registration_number: 'NGO-UG-2021-0412',
      location_id: 1,
      district: 'Mbale',
      owner_user_id: 3,
      contact_email: 'ngo@example.com',
      contact_phone: '+256 752 345 678',
      description: 'Supports smallholder farmers across Eastern Uganda with training, improved seeds, and market linkages.',
      is_verified: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 2,
      name: 'Busoga Grains Cooperative',
      org_type: 'cooperative',
      registration_number: 'COOP-BSG-2019-118',
      location_id: 2,
      district: 'Jinja',
      owner_user_id: 1,
      contact_email: 'farmer@example.com',
      contact_phone: '+256 772 123 456',
      description: 'Farmer-owned grain aggregation and drying cooperative serving Jinja, Iganga, and Bugiri.',
      is_verified: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 3,
      name: 'Elgon Coffee Growers Union',
      org_type: 'exporter',
      registration_number: 'EXP-ELG-2018-077',
      location_id: 8,
      district: 'Kapchorwa',
      owner_user_id: 4,
      contact_email: 'info@elgoncoffee.ug',
      contact_phone: '+256 701 445 890',
      description: 'High-altitude Bugisu Arabica coffee washing stations and export collective.',
      is_verified: true,
      created_at: NOW,
      updated_at: NOW,
    },
  ]

  const farmer_profiles: FarmerProfile[] = [
    {
      id: 1,
      user_id: 1,
      business_name: 'Okello Mixed Farm',
      years_of_experience: 9,
      farming_methods: 'Conservation agriculture, Organic mulching',
      certifications: 'UGOCert Pending',
      bio: 'Smallholder commercial grower supplying fresh tomatoes, maize, and beans across Jinja and Mbale.',
      rating: 4.8,
      total_reviews: 24,
      created_at: NOW,
      updated_at: NOW,
    },
  ]

  const buyer_profiles: BuyerProfile[] = [
    {
      id: 1,
      user_id: 2,
      business_name: 'Wanyama Wholesale',
      business_type: 'wholesaler',
      company_size: '10-50 staff',
      preferred_categories: 'Cereals and grains, Legumes and oilseeds, Vegetables',
      bio: 'Bulk produce aggregator supplying Kampala and Eastern Uganda supermarkets, schools, and restaurants.',
      created_at: NOW,
      updated_at: NOW,
    },
  ]

  const crop_categories: CropCategoryRecord[] = CROP_CATEGORIES_META.map((c, idx) => ({
    id: idx + 1,
    slug: c.id,
    name: c.name,
    short_name: c.shortName,
    emoji: c.emoji,
    priority_tier: c.priority === 'High priority' ? 'high_priority' : 'expansion',
    market_segment: c.marketSegment,
  }))

  const crops: Crop[] = [
    { id: 1, category_id: 1, name: 'Maize', category: 'Cereals and grains', description: 'Staple yellow and white grain for food and milling', growing_season: 'Mar-Jul / Aug-Dec', typical_yield_per_ha: 3.5, typical_yield_per_hectare: 3.5, image_url: '/images/maize.jpg', created_at: NOW, updated_at: NOW },
    { id: 2, category_id: 1, name: 'Rice', category: 'Cereals and grains', description: 'Lowland aromatic paddy rice (Super / Supa)', growing_season: 'Mar-Aug / Sep-Jan', typical_yield_per_ha: 4.0, typical_yield_per_hectare: 4.0, image_url: '/images/maize.jpg', created_at: NOW, updated_at: NOW },
    { id: 3, category_id: 2, name: 'Beans', category: 'Legumes and oilseeds', description: 'Red speckled climbing and bush beans', growing_season: 'Mar-Jun / Aug-Nov', typical_yield_per_ha: 1.8, typical_yield_per_hectare: 1.8, image_url: '/images/beans.jpg', created_at: NOW, updated_at: NOW },
    { id: 4, category_id: 2, name: 'Groundnuts', category: 'Legumes and oilseeds', description: 'Teso red high-oil groundnuts', growing_season: 'Mar-Jul / Aug-Nov', typical_yield_per_ha: 1.5, typical_yield_per_hectare: 1.5, image_url: '/images/beans.jpg', created_at: NOW, updated_at: NOW },
    { id: 5, category_id: 3, name: 'Cassava', category: 'Roots and tubers', description: 'Sweet cassava tubers for fresh sale and flour', growing_season: 'Year-round', typical_yield_per_ha: 12.0, typical_yield_per_hectare: 12.0, image_url: '/images/cassava.jpg', created_at: NOW, updated_at: NOW },
    { id: 6, category_id: 3, name: 'Sweet potatoes', category: 'Roots and tubers', description: 'Orange-fleshed vitamin-A rich sweet potatoes', growing_season: 'Mar-Jul / Sep-Jan', typical_yield_per_ha: 10.0, typical_yield_per_hectare: 10.0, image_url: '/images/cassava.jpg', created_at: NOW, updated_at: NOW },
    { id: 7, category_id: 4, name: 'Bananas', category: 'Fruits', description: 'Matooke cooking and dessert bananas', growing_season: 'Year-round', typical_yield_per_ha: 15.0, typical_yield_per_hectare: 15.0, image_url: '/images/marketplace-banner.jpg', created_at: NOW, updated_at: NOW },
    { id: 8, category_id: 4, name: 'Oranges', category: 'Fruits', description: 'Teso sweet citrus oranges', growing_season: 'Seasonal peaks', typical_yield_per_ha: 11.0, typical_yield_per_hectare: 11.0, image_url: '/images/marketplace-banner.jpg', created_at: NOW, updated_at: NOW },
    { id: 9, category_id: 5, name: 'Tomatoes', category: 'Vegetables', description: 'Vine-ripened table and processing tomatoes', growing_season: 'Year-round', typical_yield_per_ha: 18.0, typical_yield_per_hectare: 18.0, image_url: '/images/tomatoes.jpg', created_at: NOW, updated_at: NOW },
    { id: 10, category_id: 5, name: 'Onions', category: 'Vegetables', description: 'Red bulb onions for hotels and retail', growing_season: 'Dry & irrigated', typical_yield_per_ha: 12.0, typical_yield_per_hectare: 12.0, image_url: '/images/tomatoes.jpg', created_at: NOW, updated_at: NOW },
    { id: 11, category_id: 6, name: 'Arabica Coffee', category: 'Cash and industrial crops', description: 'High-altitude washed Bugisu Arabica parchment', growing_season: 'Oct-Feb main', typical_yield_per_ha: 1.2, typical_yield_per_hectare: 1.2, image_url: '/images/auth-farm-hills.jpg', created_at: NOW, updated_at: NOW },
    { id: 12, category_id: 6, name: 'Sugarcane', category: 'Cash and industrial crops', description: 'Industrial sucrose cane for Busoga mills', growing_season: '14-18 mo cycle', typical_yield_per_ha: 65.0, typical_yield_per_hectare: 65.0, image_url: '/images/auth-farm-hills.jpg', created_at: NOW, updated_at: NOW },
  ]

  const farms: Farm[] = [
    {
      id: 1,
      user_id: 1,
      owner_name: 'John Okello',
      location_id: 2,
      district: 'Jinja',
      name: 'Okello Mixed Farm',
      description: 'Irrigated vegetable plots and rain-fed grain blocks near Jinja.',
      total_area_ha: 6.5,
      certification_info: 'Good Agricultural Practices (GAP)',
      image_url: '/images/hero-farmer.jpg',
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 2,
      user_id: 1,
      owner_name: 'John Okello',
      location_id: 1,
      district: 'Mbale',
      name: 'Elgon Slope Cooperative Block',
      description: 'Highland volcanic soil farm growing beans and Arabica coffee.',
      total_area_ha: 4.2,
      certification_info: 'Organic transition',
      image_url: '/images/auth-farm-hills.jpg',
      created_at: NOW,
      updated_at: NOW,
    },
  ]

  const farm_crops: FarmCrop[] = [
    {
      id: 1,
      farm_id: 1,
      farm_name: 'Okello Mixed Farm',
      crop_id: 9,
      crop_name: 'Tomatoes',
      variety: 'Rio Grande F1',
      area_planted: 1.5,
      planting_date: '2026-10-01',
      expected_harvest_date: '2026-12-23',
      current_status: 'ready_for_harvest',
      health_pct: 94,
      moisture_pct: 72,
      estimated_yield: 2400,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 2,
      farm_id: 1,
      farm_name: 'Okello Mixed Farm',
      crop_id: 1,
      crop_name: 'Maize',
      variety: 'Longe 10H',
      area_planted: 3.0,
      planting_date: '2026-08-15',
      expected_harvest_date: '2026-12-18',
      current_status: 'harvested',
      health_pct: 90,
      moisture_pct: 58,
      estimated_yield: 4200,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 3,
      farm_id: 2,
      farm_name: 'Elgon Slope Cooperative Block',
      crop_id: 3,
      crop_name: 'Beans',
      variety: 'NABE 15',
      area_planted: 2.0,
      planting_date: '2026-09-10',
      expected_harvest_date: '2026-12-19',
      current_status: 'harvested',
      health_pct: 91,
      moisture_pct: 64,
      estimated_yield: 1600,
      created_at: NOW,
      updated_at: NOW,
    },
  ]

  return {
    users: DEMO_USERS.map((u) => ({ ...u })),
    farmer_profiles,
    buyer_profiles,
    organisations,
    locations,
    crop_categories,
    crops,
    farms,
    farm_crops,
    produce_listings: MARKETPLACE_PRODUCTS.map((p) => ({
      ...p,
      location_id: locations.find((l) => l.district.toLowerCase() === (p.district || '').toLowerCase())?.id,
    })),
  }
}

const globalForStore = globalThis as unknown as { __fs360MemoryDb?: MemoryDatabase }

export function getMemoryDb(): MemoryDatabase {
  if (!globalForStore.__fs360MemoryDb) {
    globalForStore.__fs360MemoryDb = createInitialStore()
  }
  return globalForStore.__fs360MemoryDb
}

export function nextId(rows: { id: number }[]): number {
  return rows.length === 0 ? 1 : Math.max(...rows.map((r) => r.id)) + 1
}
