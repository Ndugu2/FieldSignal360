-- FieldSignal 360 Seed Data (Eastern Uganda, UGX, 6 Categories)
-- Run after database/schema.sql: mysql -u root -p fieldsignal360 < database/seed.sql
-- Demo password for all accounts below: password123

-- 1. Demo Users (Farmer, Buyer, NGO, Admin)
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, role, organization, is_verified) VALUES
(1, 'farmer@example.com', '$2b$10$CiVUlm8BbXqGbClHr67bpOO3V/CbOZjFJcfqVIv/kKZo0OmpL3jxu', 'John', 'Okello', '+256 772 123 456', 'farmer', 'Okello Mixed Farm', TRUE),
(2, 'buyer@example.com',  '$2b$10$CiVUlm8BbXqGbClHr67bpOO3V/CbOZjFJcfqVIv/kKZo0OmpL3jxu', 'Mary', 'Wanyama', '+256 701 765 432', 'buyer', 'Wanyama Wholesale', TRUE),
(3, 'ngo@example.com',    '$2b$10$CiVUlm8BbXqGbClHr67bpOO3V/CbOZjFJcfqVIv/kKZo0OmpL3jxu', 'Grace', 'Nabirye', '+256 752 345 678', 'ngo', 'AgriGrow Uganda Foundation', TRUE),
(4, 'admin@example.com',  '$2b$10$CiVUlm8BbXqGbClHr67bpOO3V/CbOZjFJcfqVIv/kKZo0OmpL3jxu', 'David', 'Mugisha', '+256 782 998 112', 'admin', 'FieldSignal 360 Operations', TRUE);

INSERT INTO farmer_profiles (id, user_id, business_name, years_of_experience, farming_methods, rating, total_reviews) VALUES
(1, 1, 'Okello Mixed Farm', 9, 'Organic & conservation agriculture', 4.80, 24);

INSERT INTO buyer_profiles (id, user_id, business_name, business_type) VALUES
(1, 2, 'Wanyama Wholesale', 'wholesaler');

-- 2. Eastern Uganda Priority Districts + Kampala Reference
INSERT INTO locations (id, country, region, district) VALUES
(1, 'Uganda', 'Eastern', 'Mbale'),
(2, 'Uganda', 'Eastern', 'Jinja'),
(3, 'Uganda', 'Eastern', 'Iganga'),
(4, 'Uganda', 'Eastern', 'Bugiri'),
(5, 'Uganda', 'Eastern', 'Tororo'),
(6, 'Uganda', 'Eastern', 'Busia'),
(7, 'Uganda', 'Eastern', 'Soroti'),
(8, 'Uganda', 'Eastern', 'Kapchorwa'),
(9, 'Uganda', 'Eastern', 'Sironko'),
(10, 'Uganda', 'Eastern', 'Bududa'),
(11, 'Uganda', 'Central', 'Kampala');

-- 3. Six Agricultural Categories
INSERT INTO crop_categories (id, slug, name, short_name, emoji, priority_tier, market_segment) VALUES
(1, 'cereals-grains',   'Cereals and grains',        'Cereals',    '🌽', 'high_priority', 'Food, wholesale trading, milling and animal feed'),
(2, 'legumes-oilseeds', 'Legumes and oilseeds',      'Legumes',    '🥜', 'high_priority', 'Food, protein, edible oils and processing markets'),
(3, 'roots-tubers',     'Roots and tubers',          'Roots',      '🥔', 'high_priority', 'Fresh consumption, flour, processing and food security'),
(4, 'fruits',           'Fruits',                    'Fruits',     '🍊', 'high_priority', 'Retail markets, supermarkets, juice producers and wholesalers'),
(5, 'vegetables',       'Vegetables',                'Vegetables', '🥬', 'high_priority', 'Restaurants, retail markets, hotels and food distributors'),
(6, 'cash-industrial',  'Cash and industrial crops', 'Cash crops', '☕', 'expansion',     'Processors, exporters, factories and large commodity buyers');

-- 4. Core Crops across all 6 Categories
INSERT INTO crops (id, category_id, name, growing_season, typical_yield_per_ha) VALUES
(1, 1, 'Maize', 'Mar-Jun / Sep-Dec', 4.5),
(2, 1, 'Rice', 'Mar-Jul / Aug-Dec', 3.8),
(3, 2, 'Beans', 'Mar-May / Sep-Nov', 1.8),
(4, 2, 'Groundnuts', 'Mar-Jun / Aug-Nov', 1.6),
(5, 3, 'Cassava', 'Year-round', 14.0),
(6, 4, 'Bananas (Matooke)', 'Year-round', 18.0),
(7, 4, 'Oranges', 'May-Aug / Nov-Feb', 11.0),
(8, 5, 'Tomatoes', 'Year-round (irrigated)', 25.0),
(9, 5, 'Onions & Pepper', 'Apr-Jul / Oct-Jan', 12.0),
(10, 6, 'Arabica Coffee', 'Sep-Feb (main)', 1.4),
(11, 6, 'Sugarcane', 'Year-round', 70.0);

-- 5. Farms & Sample Crop Plots
INSERT INTO farms (id, user_id, location_id, name, total_area_ha) VALUES
(1, 1, 2, 'Okello Mixed Farm - Jinja', 2.40);

INSERT INTO farm_crops (id, farm_id, crop_id, variety, area_planted, expected_harvest_date, current_status, health_pct, moisture_pct) VALUES
(1, 1, 1, 'Longe 10H Hybrid', 0.60, '2027-01-10', 'ready_for_harvest', 92, 64),
(2, 1, 3, 'NABE 15', 0.40, '2027-01-02', 'growing', 88, 71),
(3, 1, 8, 'Assila F1', 0.25, '2026-12-30', 'ready_for_harvest', 95, 76);

-- 6. Sample Produce Listings (UGX)
INSERT INTO produce_listings (farmer_profile_id, farm_crop_id, location_id, title, description, available_quantity, unit, price_per_unit, currency, min_order_quantity, harvest_date, quality_grade, product_form, farming_method, is_method_verified, images) VALUES
(1, 3, 9,  'Tomatoes', 'Fresh vine-ripened red tomatoes harvested at peak flavor.', 500, 'kg', 1500, 'UGX', 10, '2026-12-23', 'A', 'Fresh', 'Organic', TRUE, '["/images/tomatoes.jpg"]'),
(1, 1, 2,  'Maize', 'Dry yellow maize under 13% moisture for milling and wholesale.', 1200, 'kg', 1200, 'UGX', 50, '2026-12-18', 'A', 'Dried', 'Conventional', TRUE, '["/images/maize.jpg"]'),
(1, 2, 1,  'Beans', 'Sorted red speckled beans grown in volcanic Elgon soils.', 800, 'kg', 1800, 'UGX', 20, '2026-12-19', 'A', 'Dried', 'Organic', TRUE, '["/images/beans.jpg"]'),
(1, NULL, 3, 'Cassava', 'Fresh sweet cassava tubers from Busoga farms.', 1500, 'kg', 1000, 'UGX', 25, '2026-12-23', 'A', 'Fresh', 'Conventional', FALSE, '["/images/cassava.jpg"]'),
(1, NULL, 7, 'Groundnuts', 'Sun-dried Teso red groundnuts for retail and oil pressing.', 700, 'kg', 3800, 'UGX', 20, '2026-12-20', 'A+', 'Dried', 'Organic', TRUE, '["/images/beans.jpg"]'),
(1, NULL, 8, 'Arabica Coffee (Parchment)', 'Washed high-altitude Bugisu Arabica coffee.', 450, 'kg', 9500, 'UGX', 20, '2026-12-21', 'AA', 'Processed', 'Organic', TRUE, '["/images/auth-farm-hills.jpg"]');

-- 7. Market Price Benchmarks (UGX/kg)
INSERT INTO market_prices (crop_id, location_id, price_per_unit, unit, currency, price_date, source) VALUES
(1, 11, 1450, 'kg', 'UGX', '2026-12-24', 'FieldSignal Market Survey'),
(1, 2,  1200, 'kg', 'UGX', '2026-12-24', 'FieldSignal Market Survey'),
(3, 1,  1800, 'kg', 'UGX', '2026-12-24', 'FieldSignal Market Survey'),
(4, 7,  3800, 'kg', 'UGX', '2026-12-24', 'FieldSignal Market Survey'),
(10, 8, 9500, 'kg', 'UGX', '2026-12-24', 'FieldSignal Market Survey');

-- 8. NGO Programs
INSERT INTO ngo_programs (manager_user_id, location_id, name, category, farmers_reached, progress_pct, impact_value_ugx, status) VALUES
(3, 1,  'Eastern Maize Value Chain', 'market_access', 1540, 82, 240000000, 'active'),
(3, 2,  'Youth Agribusiness Hub', 'training', 1380, 72, 185000000, 'active'),
(3, 7,  'Teso Drought-Resilient Seeds', 'seeds', 1120, 65, 195000000, 'active'),
(3, 11, 'Sustainable Farming Initiative', 'market_access', 2150, 78, 270000000, 'active');
