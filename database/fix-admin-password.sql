-- Fix admin password hash in existing database
-- Run this if you've already seeded the database with placeholder hashes

-- Update admin user password hash (password: admin123)
UPDATE users 
SET password_hash = '$2a$10$Dig.N1PKisOYQpxL/s3o5egRCywCaLT/IMNWXVXWJVLG/wP4nIT4O'
WHERE email = 'admin@shambamkononi.com' AND role = 'admin';

-- Update seller users password hash (password: seller123)
UPDATE users 
SET password_hash = '$2a$10$f/qFidqIv1SkRVAg284iB.4RYd0HN2UQfwqVD3fTEoOK0yRy4TeD6'
WHERE email IN ('seller1@example.com', 'seller2@example.com') AND role = 'seller';

-- Update buyer user password hash (password: buyer123)
UPDATE users 
SET password_hash = '$2a$10$wI8LZuNRXNvKLqOuLQ63YePAZe9PiKG7idhnbVR37JU7HP7G4DEPe'
WHERE email = 'buyer1@example.com' AND role = 'buyer';

