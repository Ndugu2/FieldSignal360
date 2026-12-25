-- FieldSignal 360 Database Schema (MySQL 8.4)
-- Aligned with docs/system-design.md (Eastern Uganda, UGX, 6-category taxonomy, NGO role)

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS ai_reports;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversations;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS ngo_programs;
DROP TABLE IF EXISTS saved_items;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS produce_listings;
DROP TABLE IF EXISTS farm_crops;
DROP TABLE IF EXISTS market_prices;
DROP TABLE IF EXISTS crops;
DROP TABLE IF EXISTS crop_categories;
DROP TABLE IF EXISTS farms;
DROP TABLE IF EXISTS buyer_profiles;
DROP TABLE IF EXISTS farmer_profiles;
DROP TABLE IF EXISTS locations;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- Users table (supports Farmer, Buyer, NGO, and Admin)
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(30),
    role ENUM('farmer', 'buyer', 'ngo', 'admin') NOT NULL DEFAULT 'farmer',
    organization VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- Locations table (Eastern Uganda priority districts + national coverage)
CREATE TABLE locations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    country VARCHAR(100) NOT NULL DEFAULT 'Uganda',
    region VARCHAR(100) NOT NULL DEFAULT 'Eastern',
    district VARCHAR(100) NOT NULL,
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_district (country, district),
    INDEX idx_region (region)
);

-- Six-category agricultural taxonomy
CREATE TABLE crop_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    slug VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(150) UNIQUE NOT NULL,
    short_name VARCHAR(80) NOT NULL,
    emoji VARCHAR(16),
    priority_tier ENUM('high_priority', 'expansion') NOT NULL DEFAULT 'high_priority',
    market_segment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_priority (priority_tier)
);

-- Crops table
CREATE TABLE crops (
    id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    growing_season TEXT,
    typical_yield_per_ha DECIMAL(10, 2),
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES crop_categories(id) ON DELETE RESTRICT,
    INDEX idx_category_id (category_id)
);

-- Farms table
CREATE TABLE farms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    location_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    total_area_ha DECIMAL(10, 2),
    certification_info TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE RESTRICT,
    INDEX idx_user_id (user_id),
    INDEX idx_location_id (location_id)
);

-- Farmer profiles table
CREATE TABLE farmer_profiles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE NOT NULL,
    business_name VARCHAR(255),
    years_of_experience INT,
    farming_methods TEXT,
    certifications TEXT,
    bio TEXT,
    profile_image_url VARCHAR(500),
    rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Buyer profiles table
CREATE TABLE buyer_profiles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE NOT NULL,
    business_name VARCHAR(255),
    business_type ENUM('retailer', 'wholesaler', 'restaurant', 'individual', 'processor') DEFAULT 'wholesaler',
    company_size VARCHAR(50),
    preferred_categories TEXT,
    bio TEXT,
    profile_image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Market prices table (UGX benchmarks per hub)
CREATE TABLE market_prices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    crop_id INT NOT NULL,
    location_id INT,
    price_per_unit DECIMAL(12, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL DEFAULT 'kg',
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    price_date DATE NOT NULL,
    source VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
    INDEX idx_crop_id (crop_id),
    INDEX idx_location_id (location_id),
    INDEX idx_price_date (price_date)
);

-- Farm crops table
CREATE TABLE farm_crops (
    id INT PRIMARY KEY AUTO_INCREMENT,
    farm_id INT NOT NULL,
    crop_id INT NOT NULL,
    variety VARCHAR(150),
    area_planted DECIMAL(10, 2),
    planting_date DATE,
    expected_harvest_date DATE,
    current_status ENUM('planning', 'planted', 'growing', 'ready_for_harvest', 'harvested') DEFAULT 'planted',
    health_pct TINYINT UNSIGNED DEFAULT 90,
    moisture_pct TINYINT UNSIGNED DEFAULT 65,
    estimated_yield DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
    FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE CASCADE,
    INDEX idx_farm_id (farm_id),
    INDEX idx_crop_id (crop_id)
);

-- Produce listings table
CREATE TABLE produce_listings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    farmer_profile_id INT NOT NULL,
    farm_crop_id INT,
    location_id INT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    available_quantity DECIMAL(12, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL DEFAULT 'kg',
    price_per_unit DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    min_order_quantity DECIMAL(12, 2) DEFAULT 10,
    is_negotiable BOOLEAN DEFAULT TRUE,
    harvest_date DATE,
    quality_grade VARCHAR(50) DEFAULT 'A',
    product_form ENUM('Fresh', 'Dried', 'Processed') NOT NULL DEFAULT 'Fresh',
    farming_method ENUM('Organic', 'Conventional') NOT NULL DEFAULT 'Conventional',
    is_method_verified BOOLEAN DEFAULT FALSE,
    proof_tx_signature VARCHAR(128), -- Optional Solana Memo signature
    images TEXT, -- JSON array of image paths/URLs
    is_active BOOLEAN DEFAULT TRUE,
    views_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_profile_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (farm_crop_id) REFERENCES farm_crops(id) ON DELETE SET NULL,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
    INDEX idx_farmer_profile_id (farmer_profile_id),
    INDEX idx_location_id (location_id),
    INDEX idx_product_form (product_form),
    INDEX idx_farming_method (farming_method),
    INDEX idx_is_active (is_active)
);

-- Orders table
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    buyer_profile_id INT NOT NULL,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    total_amount DECIMAL(14, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded') DEFAULT 'pending',
    shipping_address TEXT NOT NULL,
    billing_address TEXT,
    notes TEXT,
    proof_tx_signature VARCHAR(128), -- Optional Solana receipt proof
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_profile_id) REFERENCES buyer_profiles(id) ON DELETE CASCADE,
    INDEX idx_buyer_profile_id (buyer_profile_id),
    INDEX idx_order_number (order_number),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Order items table
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    produce_listing_id INT NOT NULL,
    quantity DECIMAL(12, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL DEFAULT 'kg',
    price_per_unit DECIMAL(12, 2) NOT NULL,
    total_price DECIMAL(14, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (produce_listing_id) REFERENCES produce_listings(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_produce_listing_id (produce_listing_id)
);

-- Payments table (MTN MoMo, Airtel Money, Bank)
CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    amount DECIMAL(14, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UGX',
    payment_method VARCHAR(60) NOT NULL,
    payment_status ENUM('pending', 'processing', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    transaction_id VARCHAR(255),
    payment_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_payment_status (payment_status),
    INDEX idx_transaction_id (transaction_id)
);

-- Saved items / bookmarks
CREATE TABLE saved_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    produce_listing_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (produce_listing_id) REFERENCES produce_listings(id) ON DELETE CASCADE,
    UNIQUE KEY unique_saved_item (user_id, produce_listing_id),
    INDEX idx_user_id (user_id)
);

-- NGO programs table
CREATE TABLE ngo_programs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    manager_user_id INT NOT NULL,
    location_id INT,
    name VARCHAR(255) NOT NULL,
    category ENUM('training', 'seeds', 'market_access', 'climate', 'other') DEFAULT 'training',
    farmers_reached INT DEFAULT 0,
    progress_pct TINYINT UNSIGNED DEFAULT 0,
    impact_value_ugx DECIMAL(14, 2) DEFAULT 0,
    status ENUM('planning', 'active', 'completed', 'paused') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (manager_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
    INDEX idx_manager_user_id (manager_user_id),
    INDEX idx_status (status)
);

-- Notifications table
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('order', 'payment', 'message', 'price_alert', 'system') NOT NULL DEFAULT 'system',
    href VARCHAR(255),
    is_read BOOLEAN DEFAULT FALSE,
    related_id INT,
    related_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_is_read (is_read)
);

-- Conversations table
CREATE TABLE conversations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user1_id INT NOT NULL,
    user2_id INT NOT NULL,
    produce_listing_id INT,
    status ENUM('active', 'archived', 'closed') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (produce_listing_id) REFERENCES produce_listings(id) ON DELETE SET NULL,
    UNIQUE KEY unique_conversation (user1_id, user2_id, produce_listing_id)
);

-- Messages table
CREATE TABLE messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    conversation_id INT NOT NULL,
    sender_id INT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_conversation_id (conversation_id),
    INDEX idx_sender_id (sender_id)
);

-- AI reports table
CREATE TABLE ai_reports (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    report_type ENUM('market_analysis', 'price_forecast', 'demand_prediction', 'crop_recommendation', 'business_insights') NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    parameters TEXT,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_report_type (report_type)
);
