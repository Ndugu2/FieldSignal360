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
  Order,
  OrderItem,
  Payment,
  MarketPrice,
  SavedItem,
  NgoProgram,
  Notification,
  Conversation,
  Message,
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
  orders: Order[]
  order_items: OrderItem[]
  payments: Payment[]
  market_prices: MarketPrice[]
  saved_items: SavedItem[]
  ngo_programs: NgoProgram[]
  notifications: Notification[]
  conversations: Conversation[]
  messages: Message[]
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

  const orders: Order[] = [
    {
      id: 1,
      buyer_profile_id: 1,
      order_number: 'ORD-2401',
      total_amount: 240000,
      currency: 'UGX',
      status: 'pending',
      shipping_address: 'Kampala Grain Hub, Kampala, Uganda',
      billing_address: 'Kampala Grain Hub, Kampala, Uganda',
      notes: 'Dry yellow maize (2 bags / 200 kg), moisture under 13%.',
      created_at: '2026-12-24T12:00:00.000Z',
      updated_at: '2026-12-24T12:00:00.000Z',
    },
    {
      id: 2,
      buyer_profile_id: 1,
      order_number: 'ORD-2400',
      total_amount: 540000,
      currency: 'UGX',
      status: 'confirmed',
      shipping_address: 'Mary Wanyama Wholesale, Mbale, Uganda',
      billing_address: 'Mary Wanyama Wholesale, Mbale, Uganda',
      notes: 'Sorted red speckled beans (3 bags / 300 kg).',
      created_at: '2026-12-24T10:30:00.000Z',
      updated_at: '2026-12-24T11:00:00.000Z',
    },
    {
      id: 3,
      buyer_profile_id: 1,
      order_number: 'ORD-2395',
      total_amount: 500000,
      currency: 'UGX',
      status: 'delivered',
      shipping_address: 'Busoga Foods Ltd, Iganga, Uganda',
      billing_address: 'Busoga Foods Ltd, Iganga, Uganda',
      notes: 'Fresh cassava tubers (5 bags / 500 kg). Delivered and inspected.',
      created_at: '2026-12-23T09:00:00.000Z',
      updated_at: '2026-12-23T16:00:00.000Z',
    },
  ]

  const order_items: OrderItem[] = [
    { id: 1, order_id: 1, produce_listing_id: 2, quantity: 200, unit: 'kg', price_per_unit: 1200, total_price: 240000, currency: 'UGX', created_at: '2026-12-24T12:00:00.000Z' },
    { id: 2, order_id: 2, produce_listing_id: 3, quantity: 300, unit: 'kg', price_per_unit: 1800, total_price: 540000, currency: 'UGX', created_at: '2026-12-24T10:30:00.000Z' },
    { id: 3, order_id: 3, produce_listing_id: 4, quantity: 500, unit: 'kg', price_per_unit: 1000, total_price: 500000, currency: 'UGX', created_at: '2026-12-23T09:00:00.000Z' },
  ]

  const payments: Payment[] = [
    { id: 1, order_id: 2, order_number: 'ORD-2400', amount: 540000, currency: 'UGX', payment_method: 'MTN MoMo', payment_status: 'completed', transaction_id: 'MTN-20261224-8821', payment_date: '2026-12-24T11:05:00.000Z', created_at: '2026-12-24T11:00:00.000Z', updated_at: '2026-12-24T11:05:00.000Z' },
    { id: 2, order_id: 3, order_number: 'ORD-2395', amount: 500000, currency: 'UGX', payment_method: 'Airtel Money', payment_status: 'completed', transaction_id: 'AIR-20261223-5519', payment_date: '2026-12-23T12:15:00.000Z', created_at: '2026-12-23T12:10:00.000Z', updated_at: '2026-12-23T12:15:00.000Z' },
  ]

  const market_prices: MarketPrice[] = [
    { id: 1, crop_id: 1, crop_name: 'Maize', category: 'Cereals and grains', location_id: 2, district: 'Jinja', price_per_unit: 1450, unit: 'kg', currency: 'UGX', price_date: '2026-12-24', source: 'FieldSignal 360 Enumerators', created_at: NOW },
    { id: 2, crop_id: 2, crop_name: 'Rice', category: 'Cereals and grains', location_id: 4, district: 'Bugiri', price_per_unit: 3200, unit: 'kg', currency: 'UGX', price_date: '2026-12-24', source: 'FieldSignal 360 Enumerators', created_at: NOW },
    { id: 3, crop_id: 3, crop_name: 'Beans', category: 'Legumes and oilseeds', location_id: 1, district: 'Mbale', price_per_unit: 1850, unit: 'kg', currency: 'UGX', price_date: '2026-12-24', source: 'FieldSignal 360 Enumerators', created_at: NOW },
    { id: 4, crop_id: 4, crop_name: 'Groundnuts', category: 'Legumes and oilseeds', location_id: 7, district: 'Soroti', price_per_unit: 3800, unit: 'kg', currency: 'UGX', price_date: '2026-12-24', source: 'FieldSignal 360 Enumerators', created_at: NOW },
    { id: 5, crop_id: 5, crop_name: 'Cassava', category: 'Roots and tubers', location_id: 3, district: 'Iganga', price_per_unit: 1000, unit: 'kg', currency: 'UGX', price_date: '2026-12-24', source: 'FieldSignal 360 Enumerators', created_at: NOW },
    { id: 6, crop_id: 9, crop_name: 'Tomatoes', category: 'Vegetables', location_id: 9, district: 'Sironko', price_per_unit: 1500, unit: 'kg', currency: 'UGX', price_date: '2026-12-24', source: 'FieldSignal 360 Enumerators', created_at: NOW },
    { id: 7, crop_id: 11, crop_name: 'Arabica Coffee', category: 'Cash and industrial crops', location_id: 8, district: 'Kapchorwa', price_per_unit: 9500, unit: 'kg', currency: 'UGX', price_date: '2026-12-24', source: 'Uganda Coffee Exchange', created_at: NOW },
  ]

  const saved_items: SavedItem[] = [
    { id: 1, user_id: 2, produce_listing_id: 1, title: 'Tomatoes', price_per_unit: 1500, unit: 'kg', district: 'Sironko', created_at: NOW },
    { id: 2, user_id: 2, produce_listing_id: 5, title: 'Groundnuts', price_per_unit: 3800, unit: 'kg', district: 'Soroti', created_at: NOW },
  ]

  const ngo_programs: NgoProgram[] = [
    { id: 1, manager_user_id: 3, location_id: 1, district: 'Mbale', name: 'Elgon Climate-Smart Agronomy Training', category: 'training', farmers_reached: 420, progress_pct: 72, impact_value_ugx: 340000000, status: 'active', created_at: NOW, updated_at: NOW },
    { id: 2, manager_user_id: 3, location_id: 2, district: 'Jinja', name: 'Busoga Certified Seed Distribution', category: 'seeds', farmers_reached: 310, progress_pct: 65, impact_value_ugx: 280000000, status: 'active', created_at: NOW, updated_at: NOW },
    { id: 3, manager_user_id: 3, location_id: 7, district: 'Soroti', name: 'Teso Wholesale Market Access Linkage', category: 'market_access', farmers_reached: 285, progress_pct: 78, impact_value_ugx: 270000000, status: 'active', created_at: NOW, updated_at: NOW },
  ]

  const notifications: Notification[] = [
    { id: 1, user_id: 1, title: 'New Order Received (ORD-2401)', message: 'Mary Wanyama requested 200 kg of Maize (UGX 240,000).', type: 'order', href: '/dashboard/orders', is_read: false, related_id: 1, related_type: 'order', created_at: '2026-12-24T12:00:00.000Z' },
    { id: 2, user_id: 1, title: 'Price Alert: Arabica Coffee +15%', message: 'Kapchorwa parchment coffee reached UGX 9,500/kg.', type: 'price_alert', href: '/dashboard/prices', is_read: false, created_at: '2026-12-24T09:00:00.000Z' },
    { id: 3, user_id: 2, title: 'Order Confirmed (ORD-2400)', message: 'Your payment of UGX 540,000 via MTN MoMo was verified.', type: 'payment', href: '/dashboard/payments', is_read: false, related_id: 2, related_type: 'order', created_at: '2026-12-24T11:05:00.000Z' },
  ]

  const conversations: Conversation[] = [
    { id: 1, user1_id: 1, user2_id: 2, produce_listing_id: 2, status: 'active', created_at: '2026-12-24T09:30:00.000Z', updated_at: '2026-12-24T12:05:00.000Z' },
  ]

  const messages: Message[] = [
    { id: 1, conversation_id: 1, sender_id: 2, sender_name: 'Mary Wanyama', message: 'Hello John, is the Jinja maize dried below 13% moisture?', is_read: true, created_at: '2026-12-24T09:35:00.000Z' },
    { id: 2, conversation_id: 1, sender_id: 1, sender_name: 'John Okello', message: 'Yes Mary, tested at 12.4%. Ready for pickup in 100 kg sacks.', is_read: false, created_at: '2026-12-24T12:05:00.000Z' },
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
    orders,
    order_items,
    payments,
    market_prices,
    saved_items,
    ngo_programs,
    notifications,
    conversations,
    messages,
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
