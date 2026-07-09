from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from app import db
from app.models import User, Patient, Doctor, Appointment, Review, Complaint, Notification
from app.services.gps import GPSService
from app.services.notification import NotificationService

patient_bp = Blueprint('patient', __name__)

def get_current_patient(email):
    user = User.query.filter_by(email=email).first()
    if user and user.role == 'patient' and user.patient_profile:
        return user.patient_profile
    return None

@patient_bp.route('/doctors', methods=['GET'])
@jwt_required()
def search_doctors():
    """
    Search and filter verified doctors.
    Query params: specialty, city, pincode, home_visit (true/false), lat, lng, max_distance (km)
    """
    specialty = request.args.get('specialty')
    city = request.args.get('city')
    pincode = request.args.get('pincode')
    home_visit = request.args.get('home_visit')
    lat = request.args.get('lat', type=float)
    lng = request.args.get('lng', type=float)
    max_dist = request.args.get('max_distance', default=25.0, type=float)
    
    # Base query: only approved doctors
    query = Doctor.query.filter_by(verification_status='approved')
    
    if specialty:
        query = query.filter(Doctor.specialty.ilike(f"%{specialty}%"))
    if city:
        query = query.filter(Doctor.city.ilike(f"%{city}%"))
    if pincode:
        query = query.filter(Doctor.pincode == pincode)
    if home_visit:
        is_home = home_visit.lower() == 'true'
        query = query.filter(Doctor.is_home_visit_enabled == is_home)
        
    doctors = query.all()
    
    # If coordinates are provided, compute distance and filter/sort
    if lat is not None and lng is not None:
        results = []
        for doc in doctors:
            if doc.latitude is not None and doc.longitude is not None:
                dist = GPSService.haversine_distance(lat, lng, doc.latitude, doc.longitude)
                if dist <= max_dist:
                    d_dict = doc.to_dict()
                    d_dict['distance_km'] = round(dist, 2)
                    results.append(d_dict)
        results.sort(key=lambda x: x.get('distance_km', float('inf')))
        return jsonify(results), 200
    else:
        # Sort by average rating descending
        results = [doc.to_dict() for doc in doctors]
        results.sort(key=lambda x: x.get('average_rating', 0.00), reverse=True)
        return jsonify(results), 200

@patient_bp.route('/doctors/<int:doctor_id>', methods=['GET'])
@jwt_required()
def get_doctor_profile(doctor_id):
    doc = Doctor.query.filter_by(id=doctor_id, verification_status='approved').first()
    if not doc:
        return jsonify({"msg": "Doctor not found or profile pending review"}), 404
        
    # Get reviews for this doctor
    reviews_list = [r.to_dict() for r in doc.reviews.all()]
    
    data = doc.to_dict()
    data['reviews_list'] = reviews_list
    return jsonify(data), 200

@patient_bp.route('/appointments', methods=['POST'])
@jwt_required()
def book_appointment():
    email = get_jwt_identity()
    patient = get_current_patient(email)
    if not patient:
        return jsonify({"msg": "Unauthorized: Patient profile required"}), 403
        
    data = request.get_json() or {}
    doctor_id = data.get('doctor_id')
    appointment_type = data.get('appointment_type') # 'clinic' or 'home'
    date_str = data.get('appointment_date')
    time_str = data.get('appointment_time')
    patient_notes = data.get('patient_notes')
    
    if not all([doctor_id, appointment_type, date_str, time_str]):
        return jsonify({"msg": "Missing fields: doctor_id, appointment_type, appointment_date, appointment_time"}), 400
        
    if appointment_type not in ['clinic', 'home']:
        return jsonify({"msg": "Invalid type. Must be 'clinic' or 'home'"}), 400
        
    doctor = Doctor.query.get(doctor_id)
    if not doctor or doctor.verification_status != 'approved':
        return jsonify({"msg": "Doctor not found or inactive"}), 404
        
    if appointment_type == 'home' and not doctor.is_home_visit_enabled:
        return jsonify({"msg": "This doctor does not offer home visits"}), 400
        
    try:
        appt_date = datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"msg": "Invalid date format. Use YYYY-MM-DD"}), 400
        
    try:
        appt = Appointment(
            patient_id=patient.id,
            doctor_id=doctor.id,
            appointment_type=appointment_type,
            appointment_date=appt_date,
            appointment_time=time_str,
            status='pending',
            patient_notes=patient_notes
        )
        db.session.add(appt)
        db.session.commit()
        
        # Notify the Doctor (SMS & WhatsApp & In-app)
        doctor_user = doctor.user
        notif_msg = f"New {appointment_type} appointment request from {patient.user.name} for {date_str} at {time_str}."
        NotificationService.dispatch_all(doctor_user, "New Appointment Request", notif_msg)
        
        return jsonify({"msg": "Appointment request submitted successfully", "appointment": appt.to_dict()}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Booking failed", "error": str(e)}), 500

@patient_bp.route('/appointments', methods=['GET'])
@jwt_required()
def get_appointment_history():
    email = get_jwt_identity()
    patient = get_current_patient(email)
    if not patient:
        return jsonify({"msg": "Unauthorized: Patient profile required"}), 403
        
    appts = Appointment.query.filter_by(patient_id=patient.id).order_by(Appointment.appointment_date.desc()).all()
    return jsonify([a.to_dict() for a in appts]), 200

@patient_bp.route('/doctors/<int:doctor_id>/reviews', methods=['POST'])
@jwt_required()
def add_review(doctor_id):
    email = get_jwt_identity()
    patient = get_current_patient(email)
    if not patient:
        return jsonify({"msg": "Unauthorized: Patient profile required"}), 403
        
    data = request.get_json() or {}
    rating = data.get('rating')
    review_text = data.get('review_text')
    
    if not rating or not isinstance(rating, int) or rating < 1 or rating > 5:
        return jsonify({"msg": "Rating must be an integer between 1 and 5"}), 400
        
    doctor = Doctor.query.get(doctor_id)
    if not doctor or doctor.verification_status != 'approved':
        return jsonify({"msg": "Doctor not found or inactive"}), 404
        
    try:
        # Check if already reviewed
        existing_review = Review.query.filter_by(patient_id=patient.id, doctor_id=doctor.id).first()
        if existing_review:
            existing_review.rating = rating
            existing_review.review_text = review_text
        else:
            review = Review(
                patient_id=patient.id,
                doctor_id=doctor.id,
                rating=rating,
                review_text=review_text
            )
            db.session.add(review)
            
        db.session.commit()
        
        # Recalculate average rating
        doctor.update_rating()
        db.session.commit()
        
        return jsonify({"msg": "Review saved successfully", "average_rating": float(doctor.average_rating)}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Failed to save review", "error": str(e)}), 500

@patient_bp.route('/complaints', methods=['POST'])
@jwt_required()
def file_complaint():
    email = get_jwt_identity()
    patient = get_current_patient(email)
    if not patient:
        return jsonify({"msg": "Unauthorized"}), 403
        
    data = request.get_json() or {}
    doctor_id = data.get('doctor_id')
    description = data.get('description')
    
    if not doctor_id or not description:
        return jsonify({"msg": "Doctor ID and description are required"}), 400
        
    try:
        complaint = Complaint(
            user_id=patient.user_id,
            doctor_id=doctor_id,
            description=description,
            status='pending'
        )
        db.session.add(complaint)
        db.session.commit()
        return jsonify({"msg": "Complaint filed successfully"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Failed to file complaint", "error": str(e)}), 500
