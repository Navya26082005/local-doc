from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from app import db

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(50), nullable=False) # 'patient', 'doctor', 'admin'
    name = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    language_preference = db.Column(db.String(10), default='en') # 'en', 'te', 'ta'
    theme_preference = db.Column(db.String(10), default='light') # 'light', 'dark'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    patient_profile = db.relationship('Patient', backref='user', uselist=False, cascade="all, delete-orphan")
    doctor_profile = db.relationship('Doctor', backref='user', uselist=False, cascade="all, delete-orphan")
    notifications = db.relationship('Notification', backref='user', lazy='dynamic', cascade="all, delete-orphan")
    complaints = db.relationship('Complaint', backref='user', lazy='dynamic', cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
        
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "role": self.role,
            "name": self.name,
            "phone": self.phone,
            "language_preference": self.language_preference,
            "theme_preference": self.theme_preference,
            "created_at": self.created_at.isoformat()
        }

class Patient(db.Model):
    __tablename__ = 'patients'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    dob = db.Column(db.Date, nullable=True)
    gender = db.Column(db.String(20), nullable=True)
    blood_group = db.Column(db.String(10), nullable=True)
    emergency_contact_name = db.Column(db.String(255), nullable=True)
    emergency_contact_phone = db.Column(db.String(20), nullable=True)
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)
    
    # Relationship
    appointments = db.relationship('Appointment', backref='patient', lazy='dynamic', cascade="all, delete-orphan")
    reviews = db.relationship('Review', backref='patient', lazy='dynamic', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "dob": self.dob.isoformat() if self.dob else None,
            "gender": self.gender,
            "blood_group": self.blood_group,
            "emergency_contact_name": self.emergency_contact_name,
            "emergency_contact_phone": self.emergency_contact_phone,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "user_details": self.user.to_dict() if self.user else None
        }

class Doctor(db.Model):
    __tablename__ = 'doctors'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    specialty = db.Column(db.String(100), nullable=False)
    qualifications = db.Column(db.Text, nullable=False)
    license_number = db.Column(db.String(100), unique=True, nullable=False)
    license_document_url = db.Column(db.String(500), nullable=True)
    profile_image_url = db.Column(db.String(500), nullable=True)
    consultation_fee = db.Column(db.Numeric(10, 2), nullable=False, default=0.00)
    experience_years = db.Column(db.Integer, nullable=False, default=0)
    timings = db.Column(db.JSON, nullable=True)  # Format: {"monday": {"start": "09:00", "end": "17:00"}, ...}
    languages = db.Column(db.ARRAY(db.String), default=list) # e.g. ['English', 'Telugu', 'Tamil']
    is_verified = db.Column(db.Boolean, default=False)
    verification_status = db.Column(db.String(20), default='pending') # 'pending', 'approved', 'rejected'
    availability_status = db.Column(db.String(20), default='available') # 'available', 'busy', 'offline'
    is_home_visit_enabled = db.Column(db.Boolean, default=False)
    city = db.Column(db.String(100), nullable=False)
    pincode = db.Column(db.String(20), nullable=False)
    address = db.Column(db.Text, nullable=False)
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)
    average_rating = db.Column(db.Numeric(3, 2), default=0.00)
    
    # Relationships
    appointments = db.relationship('Appointment', backref='doctor', lazy='dynamic', cascade="all, delete-orphan")
    reviews = db.relationship('Review', backref='doctor', lazy='dynamic', cascade="all, delete-orphan")
    complaints = db.relationship('Complaint', backref='doctor', lazy='dynamic', cascade="all, delete-orphan")

    def update_rating(self):
        ratings = [r.rating for r in self.reviews.all()]
        if ratings:
            self.average_rating = sum(ratings) / len(ratings)
        else:
            self.average_rating = 0.00

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "specialty": self.specialty,
            "qualifications": self.qualifications,
            "license_number": self.license_number,
            "license_document_url": self.license_document_url,
            "profile_image_url": self.profile_image_url,
            "consultation_fee": float(self.consultation_fee),
            "experience_years": self.experience_years,
            "timings": self.timings,
            "languages": self.languages,
            "is_verified": self.is_verified,
            "verification_status": self.verification_status,
            "availability_status": self.availability_status,
            "is_home_visit_enabled": self.is_home_visit_enabled,
            "city": self.city,
            "pincode": self.pincode,
            "address": self.address,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "average_rating": float(self.average_rating),
            "user_details": self.user.to_dict() if self.user else None
        }

class Appointment(db.Model):
    __tablename__ = 'appointments'
    
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id', ondelete='CASCADE'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id', ondelete='CASCADE'), nullable=False)
    appointment_type = db.Column(db.String(20), nullable=False) # 'clinic', 'home'
    appointment_date = db.Column(db.Date, nullable=False)
    appointment_time = db.Column(db.String(20), nullable=False)
    status = db.Column(db.String(20), default='pending') # 'pending', 'accepted', 'rejected', 'completed', 'cancelled'
    patient_notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "patient_id": self.patient_id,
            "doctor_id": self.doctor_id,
            "appointment_type": self.appointment_type,
            "appointment_date": self.appointment_date.isoformat(),
            "appointment_time": self.appointment_time,
            "status": self.status,
            "patient_notes": self.patient_notes,
            "created_at": self.created_at.isoformat(),
            "patient": self.patient.to_dict() if self.patient else None,
            "doctor": self.doctor.to_dict() if self.doctor else None
        }

class Review(db.Model):
    __tablename__ = 'reviews'
    
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id', ondelete='CASCADE'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id', ondelete='CASCADE'), nullable=False)
    rating = db.Column(db.Integer, nullable=False)
    review_text = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "patient_id": self.patient_id,
            "doctor_id": self.doctor_id,
            "rating": self.rating,
            "review_text": self.review_text,
            "created_at": self.created_at.isoformat(),
            "patient_name": self.patient.user.name if self.patient and self.patient.user else "Patient"
        }

class Notification(db.Model):
    __tablename__ = 'notifications'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "message": self.message,
            "is_read": self.is_read,
            "created_at": self.created_at.isoformat()
        }

class Complaint(db.Model):
    __tablename__ = 'complaints'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id', ondelete='CASCADE'), nullable=False)
    description = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='pending') # 'pending', 'resolved'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "doctor_id": self.doctor_id,
            "description": self.description,
            "status": self.status,
            "created_at": self.created_at.isoformat(),
            "user_details": self.user.to_dict() if self.user else None,
            "doctor_details": self.doctor.to_dict() if self.doctor else None
        }
