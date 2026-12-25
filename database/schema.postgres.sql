-- FieldSignal 360 Database Schema (PostgreSQL 16)
-- Aligned with docs/system-design.md (Eastern Uganda, UGX, 6-category taxonomy, NGO role)

DROP TABLE IF EXISTS ai_reports CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS conversations CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS ngo_programs CASCADE;
DROP TABLE IF EXISTS saved_items CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS produce_listings CASCADE;
DROP TABLE IF EXISTS farm_crops CASCADE;
DROP TABLE IF EXISTS market_prices CASCADE;
DROP TABLE IF EXISTS crops CASCADE;
DROP TABLE IF EXISTS crop_categories CASCADE;
DROP TABLE IF EXISTS farms CASCADE;
DROP TABLE IF EXISTS buyer_profiles CASCADE;
DROP TABLE IF EXISTS farmer_profiles CASCADE;
DROP TABLE IF EXISTS organisations CASCADE;
DROP TABLE IF EXISTS locations CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(30),
    role VARCHAR(20) NOT NULL DEFAULT 'farmer'
      CHECK (role IN ('farmer', 'buyer', 'ngo', 'admin')),
    organization VARCHAR(255),
    organisation_id INT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE locations (
    id SERIAL PRIMARY KEY,
    country VARCHAR(100) NOT NULL DEFAULT 'Uganda',
    region VARCHAR(100) NOT NULL DEFAULT 'Eastern',
    district VARCHAR(100) NOT NULL,
    address TEXT,
    latitude NUMERIC(10, 8),
    longitude NUMERIC(11, 8),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (country, district)
);

CREATE TABLE organisations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    org_type VARCHAR(30) NOT NULL DEFAULT 'cooperative'
      CHECK (org_type IN ('ngo', 'cooperative', 'processor', 'exporter', 'government', 'private')),
    registration_number VARCHAR(100),
    location_id INT REFERENCES locations(id) ON DELETE SET NULL,
    owner_user_id INT REFERENCES users(id) ON DELETE SET NULL,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(30),
    website VARCHAR(255),
    description TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE users
    ADD CONSTRAINT fk_users_organisation
    FOREIGN KEY (organisation_id) REFERENCES organisations(id) ON DELETE SET NULL;

CREATE TABLE crop_categories (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(150) UNIQUE NOT NULL,
    short_name VARCHAR(80) NOT NULL,
    emoji VARCHAR(16),
    priority_tier VARCHAR(20) NOT NULL DEFAULT 'high_priority'
      CHECK (priority_tier IN ('high_priority', 'expansion')),
    market_segment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE crops (
    id SERIAL PRIMARY KEY,
    category_id INT NOT NULL REFERENCES crop_categories(id) ON DELETE RESTRICT,
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    growing_season TEXT,
    typical_yield_per_ha NUMERIC(10, 2),
    image_url VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE farms (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    location_id INT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    total_area_ha NUMERIC(10, 2),
    certification_info TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE farmer_profiles (
    id SERIAL PRIMARY KEY,
    user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(255),
    years_of_experience INT,
    farming_methods TEXT,
    certifications TEXT,
    bio TEXT,
    profile_image_url VARCHAR(500),
    rating NUMERIC(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE buyer_profiles (
    id SERIAL PRIMARY KEY,
    user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(255),
    business_type VARCHAR(30) DEFAULT 'wholesaler'
      CHECK (business_type IN ('retailer', 'wholesaler', 'restaurant', 'individual', 'processor')),
    company_size VARCHAR(50),
    preferred_categories TEXT,
    bio TEXT,
    profile_image_url VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE market_prices (
    id SERIAL PRIMARY KEY,
    crop_id INT NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
    location_id INT REFERENCES locations(id) ON DELETE SET NULL,
    price_per_unit NUMERIC(12, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL DEFAULT 'kg',
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    price_date DATE NOT NULL,
    source VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE farm_crops (
    id SERIAL PRIMARY KEY,
    farm_id INT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
    crop_id INT NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
    variety VARCHAR(150),
    area_planted NUMERIC(10, 2),
    planting_date DATE,
    expected_harvest_date DATE,
    current_status VARCHAR(30) DEFAULT 'planted'
      CHECK (current_status IN ('planning', 'planted', 'growing', 'ready_for_harvest', 'harvested')),
    health_pct INT DEFAULT 90,
    moisture_pct INT DEFAULT 65,
    estimated_yield NUMERIC(10, 2),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE produce_listings (
    id SERIAL PRIMARY KEY,
    farmer_profile_id INT NOT NULL REFERENCES farmer_profiles(id) ON DELETE CASCADE,
    farm_crop_id INT REFERENCES farm_crops(id) ON DELETE SET NULL,
    location_id INT REFERENCES locations(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    available_quantity NUMERIC(12, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL DEFAULT 'kg',
    price_per_unit NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    min_order_quantity NUMERIC(12, 2) DEFAULT 10,
    is_negotiable BOOLEAN DEFAULT TRUE,
    harvest_date DATE,
    quality_grade VARCHAR(50) DEFAULT 'A',
    product_form VARCHAR(20) NOT NULL DEFAULT 'Fresh'
      CHECK (product_form IN ('Fresh', 'Dried', 'Processed')),
    farming_method VARCHAR(20) NOT NULL DEFAULT 'Conventional'
      CHECK (farming_method IN ('Organic', 'Conventional')),
    is_method_verified BOOLEAN DEFAULT FALSE,
    proof_tx_signature VARCHAR(128),
    images JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    views_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    buyer_profile_id INT NOT NULL REFERENCES buyer_profiles(id) ON DELETE CASCADE,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    total_amount NUMERIC(14, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    status VARCHAR(20) DEFAULT 'pending'
      CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
    shipping_address TEXT NOT NULL,
    billing_address TEXT,
    notes TEXT,
    proof_tx_signature VARCHAR(128),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    produce_listing_id INT NOT NULL REFERENCES produce_listings(id) ON DELETE CASCADE,
    quantity NUMERIC(12, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL DEFAULT 'kg',
    price_per_unit NUMERIC(12, 2) NOT NULL,
    total_price NUMERIC(14, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    amount NUMERIC(14, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    payment_method VARCHAR(60) NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'pending'
      CHECK (payment_status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
    transaction_id VARCHAR(255),
    payment_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE saved_items (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    produce_listing_id INT NOT NULL REFERENCES produce_listings(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, produce_listing_id)
);

CREATE TABLE ngo_programs (
    id SERIAL PRIMARY KEY,
    manager_user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    location_id INT REFERENCES locations(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(30) DEFAULT 'training'
      CHECK (category IN ('training', 'seeds', 'market_access', 'climate', 'other')),
    farmers_reached INT DEFAULT 0,
    progress_pct INT DEFAULT 0,
    impact_value_ugx NUMERIC(14, 2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active'
      CHECK (status IN ('planning', 'active', 'completed', 'paused')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(20) NOT NULL DEFAULT 'system'
      CHECK (type IN ('order', 'payment', 'message', 'price_alert', 'system')),
    href VARCHAR(255),
    is_read BOOLEAN DEFAULT FALSE,
    related_id INT,
    related_type VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,
    user1_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user2_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    produce_listing_id INT REFERENCES produce_listings(id) ON DELETE SET NULL,
    status VARCHAR(20) DEFAULT 'active'
      CHECK (status IN ('active', 'archived', 'closed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user1_id, user2_id, produce_listing_id)
);

CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    conversation_id INT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_reports (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    report_type VARCHAR(30) NOT NULL
      CHECK (report_type IN ('market_analysis', 'price_forecast', 'demand_prediction', 'crop_recommendation', 'business_insights')),
    title VARCHAR(255) NOT NULL,
    content JSONB NOT NULL,
    parameters JSONB,
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_organisations_type ON organisations(org_type);
CREATE INDEX idx_locations_region ON locations(region);
CREATE INDEX idx_farms_user ON farms(user_id);
CREATE INDEX idx_farm_crops_farm ON farm_crops(farm_id);
CREATE INDEX idx_produce_active ON produce_listings(is_active);
CREATE INDEX idx_produce_form ON produce_listings(product_form);
CREATE INDEX idx_produce_method ON produce_listings(farming_method);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_market_prices_date ON market_prices(price_date);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
