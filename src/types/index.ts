// User Types
export type UserRole = 'farmer' | 'buyer' | 'ngo' | 'admin'

export interface User {
  id: number
  email: string
  password_hash?: string
  first_name: string
  last_name: string
  phone?: string
  role: UserRole
  organization?: string
  organisation_id?: number
  location?: string
  avatar_url?: string
  is_verified: boolean
  created_at: string
  updated_at: string
}

export type OrganisationType =
  | 'ngo'
  | 'cooperative'
  | 'processor'
  | 'exporter'
  | 'government'
  | 'private'

export interface Organisation {
  id: number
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
  is_verified: boolean
  created_at: string
  updated_at: string
}

export interface Location {
  id: number
  country: string
  region: string
  district: string
  address?: string
  latitude?: number
  longitude?: number
  created_at: string
  updated_at: string
}

export interface Farm {
  id: number
  user_id: number
  owner_name?: string
  location_id: number
  district?: string
  name: string
  description?: string
  total_area_ha?: number
  certification_info?: string
  image_url?: string
  created_at: string
  updated_at: string
}

export type FarmCropStatus =
  | 'planning'
  | 'planted'
  | 'growing'
  | 'ready_for_harvest'
  | 'harvested'

export interface FarmCrop {
  id: number
  farm_id: number
  farm_name?: string
  crop_id: number
  crop_name?: string
  variety?: string
  area_planted?: number
  planting_date?: string
  expected_harvest_date?: string
  current_status: FarmCropStatus
  health_pct?: number
  moisture_pct?: number
  estimated_yield?: number
  created_at: string
  updated_at: string
}

export interface FarmerProfile {
  id: number
  user_id: number
  business_name?: string
  years_of_experience?: number
  farming_methods?: string
  certifications?: string
  bio?: string
  profile_image_url?: string
  rating: number
  total_reviews: number
  created_at: string
  updated_at: string
}

export interface BuyerProfile {
  id: number
  user_id: number
  business_name?: string
  business_type: 'retailer' | 'wholesaler' | 'restaurant' | 'individual' | 'processor'
  company_size?: string
  preferred_categories?: string
  bio?: string
  profile_image_url?: string
  created_at: string
  updated_at: string
}

// Product Types
export interface Crop {
  id: number
  category_id?: number
  name: string
  category: string
  description?: string
  growing_season?: string
  typical_yield_per_hectare?: number
  typical_yield_per_ha?: number
  image_url?: string
  created_at: string
  updated_at: string
}

export interface ProduceListing {
  id: number
  farmer_profile_id: number
  farm_crop_id: number
  location_id?: number
  title: string
  category?: string
  farmer_name?: string
  district?: string
  description?: string
  available_quantity: number
  unit: string
  price_per_unit: number
  currency: string
  min_order_quantity?: number
  is_negotiable: boolean
  harvest_date?: string
  quality_grade?: string
  farming_method?: 'Organic' | 'Conventional'
  is_method_verified?: boolean
  product_form?: 'Fresh' | 'Dried' | 'Processed'
  rating?: number
  reviews_count?: number
  images?: string
  is_active: boolean
  views_count: number
  created_at: string
  updated_at: string
}

// Order Types
export interface Order {
  id: number
  buyer_profile_id: number
  order_number: string
  total_amount: number
  currency: string
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  shipping_address: string
  billing_address?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: number
  order_id: number
  produce_listing_id: number
  quantity: number
  unit: string
  price_per_unit: number
  total_price: number
  currency: string
  created_at: string
}

export interface OrderWithItems extends Order {
  items?: OrderItem[]
}

export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded'

export interface Payment {
  id: number
  order_id: number
  order_number?: string
  amount: number
  currency: string
  payment_method: string
  payment_status: PaymentStatus
  transaction_id?: string
  payment_date?: string
  created_at: string
  updated_at: string
}

export interface MarketPrice {
  id: number
  crop_id: number
  crop_name?: string
  category?: string
  location_id?: number
  district?: string
  price_per_unit: number
  unit: string
  currency: string
  price_date: string
  source?: string
  created_at: string
}

export interface SavedItem {
  id: number
  user_id: number
  produce_listing_id: number
  title?: string
  price_per_unit?: number
  unit?: string
  district?: string
  created_at: string
}

export type NgoProgramCategory = 'training' | 'seeds' | 'market_access' | 'climate' | 'other'
export type NgoProgramStatus = 'planning' | 'active' | 'completed' | 'paused'

export interface NgoProgram {
  id: number
  manager_user_id: number
  location_id?: number
  district?: string
  name: string
  category: NgoProgramCategory
  farmers_reached: number
  progress_pct: number
  impact_value_ugx: number
  status: NgoProgramStatus
  created_at: string
  updated_at: string
}

export type NotificationType = 'order' | 'payment' | 'message' | 'price_alert' | 'system'

export interface Notification {
  id: number
  user_id: number
  title: string
  message: string
  type: NotificationType
  href?: string
  is_read: boolean
  related_id?: number
  related_type?: string
  created_at: string
}

export interface Conversation {
  id: number
  user1_id: number
  user2_id: number
  produce_listing_id?: number
  status: 'active' | 'archived' | 'closed'
  created_at: string
  updated_at: string
}

export interface Message {
  id: number
  conversation_id: number
  sender_id: number
  sender_name?: string
  message: string
  is_read: boolean
  created_at: string
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}
