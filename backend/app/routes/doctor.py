from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User, Doctor, Appointment
from app.services.notification import NotificationService

doctor_bp = Blueprint('doctor', __name__)

def get_current_doctor(email):
    user = User.query.filter_by(email=email).first()
    if user and user.role == 'doctor' and user.doctor_profile:
        return user.doctor_profile
    return None

@doctor_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    email = get_jwt_identity()
    doctor = get_current_doctor(email)
    if not doctor:
        return jsonify({"msg": "Unauthorized: Doctor profile required"}), 403
        
    data = request.get_json() or {}
    
    # Allowed updates
    if 'availability_status' in data:
        status = data['availability_status']
        if status not in ['available', 'busy', 'offline']:
            return jsonify({"msg": "Invalid availability status. Must be available, busy, or offline"}), 400
        doctor.availability_status = status
        
    if 'is_home_visit_enabled' in data:
        doctor.is_home_visit_enabled = bool(data['is_home_visit_enabled'])
        
    if 'consultation_fee' in data:
        try:
            doctor.consultation_fee = float(data['consultation_fee'])
        except ValueError:
            pass
            
    if 'experience_years' in data:
        try:
            doctor.experience_years = int(data['experience_years'])
        except ValueError:
            pass
            
    if 'timings' in data:
        doctor.timings = data['timings'] # Expects JSON structure
        
    if 'languages' in data:
        doctor.languages = list(data['languages'])
        
    if 'address' in data:
        doctor.address = data['address']
    if 'city' in data:
        doctor.city = data['city']
    if 'pincode' in data:
        doctor.pincode = data['pincode']
        
    if 'latitude' in data:
        doctor.latitude = float(data['latitude']) if data['latitude'] is not None else None
    if 'longitude' in data:
        doctor.longitude = float(data['longitude']) if data['longitude'] is not None else None
        
    # User fields
    user = doctor.user
    if 'name' in data:
        user.name = data['name']
    if 'phone' in data:
        user.phone = data['phone']
        
    try:
        db.session.commit()
        return jsonify({"msg": "Profile updated successfully", "profile": doctor.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Failed to update profile", "error": str(e)}), 500

@doctor_bp.route('/appointments', methods=['GET'])
@jwt_required()
def get_doctor_appointments():
    email = get_jwt_identity()
    doctor = get_current_doctor(email)
    if not doctor:
        return jsonify({"msg": "Unauthorized: Doctor profile required"}), 403
        
    appts = Appointment.query.filter_by(doctor_id=doctor.id).order_by(Appointment.appointment_date.desc()).all()
    return jsonify([a.to_dict() for a in appts]), 200

@doctor_bp.route('/appointments/<int:appt_id>/status', methods=['PATCH'])
@jwt_required()
def update_appointment_status(appt_id):
    email = get_jwt_identity()
    doctor = get_current_doctor(email)
    if not doctor:
        return jsonify({"msg": "Unauthorized: Doctor profile required"}), 403
        
    appt = Appointment.query.filter_by(id=appt_id, doctor_id=doctor.id).first()
    if not appt:
        return jsonify({"msg": "Appointment not found"}), 404
        
    data = request.get_json() or {}
    new_status = data.get('status') # 'accepted', 'rejected', 'completed', 'cancelled'
    
    if new_status not in ['accepted', 'rejected', 'completed', 'cancelled']:
        return jsonify({"msg": "Invalid status code"}), 400
        
    try:
        appt.status = new_status
        db.session.commit()
        
        # Notify the Patient (SMS, WhatsApp, In-app)
        patient_user = appt.patient.user
        notif_msg = f"Your appointment request with Dr. {doctor.user.name} has been {new_status}."
        NotificationService.dispatch_all(patient_user, "Appointment Update", notif_msg)
        
        return jsonify({"msg": f"Appointment status updated to {new_status}", "appointment": appt.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Failed to update status", "error": str(e)}), 500

@doctor_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_doctor_stats():
    email = get_jwt_identity()
    doctor = get_current_doctor(email)
    if not doctor:
        return jsonify({"msg": "Unauthorized"}), 403
        
    appts = Appointment.query.filter_by(doctor_id=doctor.id).all()
    
    total = len(appts)
    pending = len([a for a in appts if a.status == 'pending'])
    accepted = len([a for a in appts if a.status == 'accepted'])
    completed = len([a for a in appts if a.status == 'completed'])
    
    return jsonify({
        "total_appointments": total,
        "pending_appointments": pending,
        "accepted_appointments": accepted,
        "completed_appointments": completed,
        "rating": float(doctor.average_rating)
    }), 200
