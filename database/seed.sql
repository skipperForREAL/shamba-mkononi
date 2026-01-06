-- Seed data for Shamba Mkononi

-- Insert categories
INSERT INTO categories (name, description, icon) VALUES
('Vegetables', 'Fresh vegetables from local farms', '🥬'),
('Fruits', 'Seasonal and tropical fruits', '🍎'),
('Grains', 'Cereals and grains', '🌾'),
('Dairy', 'Milk, cheese, and dairy products', '🥛'),
('Livestock', 'Meat, poultry, and eggs', '🐔'),
('Spices', 'Herbs and spices', '🌿'),
('Nuts', 'Nuts and seeds', '🥜'),
('Honey', 'Natural honey products', '🍯');

-- Insert admin user (password: admin123)
-- Password hash for 'admin123' using bcrypt (rounds=10)
INSERT INTO users (email, password_hash, role, full_name, phone, location, is_approved, is_active) VALUES
('admin@shambamkononi.com', '$2a$10$Dig.N1PKisOYQpxL/s3o5egRCywCaLT/IMNWXVXWJVLG/wP4nIT4O', 'admin', 'Admin User', '+255123456789', 'Dar es Salaam', true, true);

-- Insert sample seller users (password: seller123)
-- Password hash for 'seller123' using bcrypt
INSERT INTO users (email, password_hash, role, full_name, phone, location, is_approved, is_active) VALUES
('seller1@example.com', '$2a$10$f/qFidqIv1SkRVAg284iB.4RYd0HN2UQfwqVD3fTEoOK0yRy4TeD6', 'seller', 'John Farmer', '+255111222333', 'Arusha', true, true),
('seller2@example.com', '$2a$10$f/qFidqIv1SkRVAg284iB.4RYd0HN2UQfwqVD3fTEoOK0yRy4TeD6', 'seller', 'Mary Agriculturist', '+255444555666', 'Kilimanjaro', true, true);

-- Insert sample buyer user (password: buyer123)
-- Password hash for 'buyer123' using bcrypt
INSERT INTO users (email, password_hash, role, full_name, phone, location, is_approved, is_active) VALUES
('buyer1@example.com', '$2a$10$wI8LZuNRXNvKLqOuLQ63YePAZe9PiKG7idhnbVR37JU7HP7G4DEPe', 'buyer', 'Jane Customer', '+255777888999', 'Dar es Salaam', true, true);

