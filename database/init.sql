-- Create Tables if not exist

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    language_preference VARCHAR(10) DEFAULT 'en',
    theme_preference VARCHAR(10) DEFAULT 'light',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patients (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    dob DATE,
    gender VARCHAR(20),
    blood_group VARCHAR(10),
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(20),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS doctors (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    specialty VARCHAR(100) NOT NULL,
    qualifications TEXT NOT NULL,
    license_number VARCHAR(100) UNIQUE NOT NULL,
    license_document_url VARCHAR(500),
    profile_image_url VARCHAR(500),
    consultation_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    experience_years INTEGER NOT NULL DEFAULT 0,
    timings JSONB,
    languages TEXT[] DEFAULT '{}',
    is_verified BOOLEAN DEFAULT FALSE,
    verification_status VARCHAR(20) DEFAULT 'pending',
    availability_status VARCHAR(20) DEFAULT 'available',
    is_home_visit_enabled BOOLEAN DEFAULT FALSE,
    city VARCHAR(100) NOT NULL,
    pincode VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    average_rating DECIMAL(3, 2) DEFAULT 0.00
);

CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id INTEGER REFERENCES doctors(id) ON DELETE CASCADE,
    appointment_type VARCHAR(20) NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    patient_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id INTEGER REFERENCES doctors(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS complaints (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    doctor_id INTEGER REFERENCES doctors(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Accounts (Passwords are hashes of 'Pass123' using Werkzeug hashing helper)
-- Hash generated for 'Pass123' is 'scrypt:32768:8:1$bC04u8Xb5rB4VbX9$df9724128f731adbc0d9841f39cbf81ef275b282ea8149eb0f7bdf753b821ffae0ccb53805ef969d2d8544e339d67566d5b0a31777dbe537ce21c2e634fb7250'

INSERT INTO users (email, password_hash, role, name, phone, language_preference, theme_preference)
VALUES 
('admin@localdoc.com', 'scrypt:32768:8:1$bC04u8Xb5rB4VbX9$df9724128f731adbc0d9841f39cbf81ef275b282ea8149eb0f7bdf753b821ffae0ccb53805ef969d2d8544e339d67566d5b0a31777dbe537ce21c2e634fb7250', 'admin', 'System Admin', '+919999999999', 'en', 'light')
ON CONFLICT (email) DO NOTHING;

INSERT INTO users (email, password_hash, role, name, phone, language_preference, theme_preference)
VALUES 
('patient@localdoc.com', 'scrypt:32768:8:1$bC04u8Xb5rB4VbX9$df9724128f731adbc0d9841f39cbf81ef275b282ea8149eb0f7bdf753b821ffae0ccb53805ef969d2d8544e339d67566d5b0a31777dbe537ce21c2e634fb7250', 'patient', 'Vijay Kumar', '+919876543210', 'en', 'light')
ON CONFLICT (email) DO NOTHING;

INSERT INTO patients (user_id, dob, gender, blood_group, emergency_contact_name, emergency_contact_phone, latitude, longitude)
SELECT id, '1995-05-15', 'Male', 'O+', 'Anitha Kumar', '+919876543211', 17.3850, 78.4867
FROM users WHERE email = 'patient@localdoc.com'
ON CONFLICT DO NOTHING;

-- Seed Doctor 1 (Approved, General Physician, offers Home Visits, available)
INSERT INTO users (email, password_hash, role, name, phone, language_preference, theme_preference)
VALUES 
('doctor1@localdoc.com', 'scrypt:32768:8:1$bC04u8Xb5rB4VbX9$df9724128f731adbc0d9841f39cbf81ef275b282ea8149eb0f7bdf753b821ffae0ccb53805ef969d2d8544e339d67566d5b0a31777dbe537ce21c2e634fb7250', 'doctor', 'Dr. Ramesh Babu', '+919123456780', 'en', 'light')
ON CONFLICT (email) DO NOTHING;

INSERT INTO doctors (user_id, specialty, qualifications, license_number, consultation_fee, experience_years, timings, languages, is_verified, verification_status, availability_status, is_home_visit_enabled, city, pincode, address, latitude, longitude, average_rating)
SELECT 
    id, 
    'General Physician', 
    'MBBS, MD (General Medicine)', 
    'MC-12345', 
    500.00, 
    12, 
    '{"monday": {"end": "17:00", "start": "09:00"}, "tuesday": {"end": "17:00", "start": "09:00"}, "wednesday": {"end": "17:00", "start": "09:00"}, "thursday": {"end": "17:00", "start": "09:00"}, "friday": {"end": "17:00", "start": "09:00"}}'::jsonb, 
    ARRAY['English', 'Telugu'], 
    TRUE, 
    'approved', 
    'available', 
    TRUE, 
    'Hyderabad', 
    '500001', 
    'Room 102, City Clinics, Abids', 
    17.3912, 
    78.4798, 
    4.50
FROM users WHERE email = 'doctor1@localdoc.com'
ON CONFLICT (license_number) DO NOTHING;

-- Seed Doctor 2 (Pending approval)
INSERT INTO users (email, password_hash, role, name, phone, language_preference, theme_preference)
VALUES 
('doctor2@localdoc.com', 'scrypt:32768:8:1$bC04u8Xb5rB4VbX9$df9724128f731adbc0d9841f39cbf81ef275b282ea8149eb0f7bdf753b821ffae0ccb53805ef969d2d8544e339d67566d5b0a31777dbe537ce21c2e634fb7250', 'doctor', 'Dr. Priya Mani', '+919123456781', 'ta', 'light')
ON CONFLICT (email) DO NOTHING;

INSERT INTO doctors (user_id, specialty, qualifications, license_number, consultation_fee, experience_years, timings, languages, is_verified, verification_status, availability_status, is_home_visit_enabled, city, pincode, address, latitude, longitude, average_rating)
SELECT 
    id, 
    'Pediatrician', 
    'MBBS, DCH (Pediatrics)', 
    'MC-67890', 
    400.00, 
    6, 
    '{"monday": {"end": "18:00", "start": "10:00"}, "tuesday": {"end": "18:00", "start": "10:00"}, "wednesday": {"end": "18:00", "start": "10:00"}, "thursday": {"end": "18:00", "start": "10:00"}, "friday": {"end": "18:00", "start": "10:00"}}'::jsonb, 
    ARRAY['English', 'Tamil'], 
    FALSE, 
    'pending', 
    'available', 
    FALSE, 
    'Chennai', 
    '600001', 
    'Flat 4A, Green Meadows, Adyar', 
    13.0012, 
    80.2565, 
    0.00
FROM users WHERE email = 'doctor2@localdoc.com'
ON CONFLICT (license_number) DO NOTHING;
