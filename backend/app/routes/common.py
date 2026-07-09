from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User, Doctor, Notification
from app.services.gps import GPSService

common_bp = Blueprint('common', __name__)

@common_bp.route('/public-stats', methods=['GET'])
def get_public_stats():
    """
    Returns counts for landing page hero section.
    """
    total_approved = Doctor.query.filter_by(verification_status='approved').count()
    distinct_specialties = db.session.query(Doctor.specialty).filter(Doctor.verification_status=='approved').distinct().count()
    distinct_cities = db.session.query(Doctor.city).filter(Doctor.verification_status=='approved').distinct().count()
    
    return jsonify({
        "doctors_count": total_approved,
        "specialties_count": distinct_specialties or 10,  # Fallback to base number
        "cities_count": distinct_cities or 5
    }), 200

@common_bp.route('/specialties', methods=['GET'])
def get_specialties():
    """
    Gets list of all medical specialties present in system plus standard fallbacks.
    """
    try:
        db_specialties = db.session.query(Doctor.specialty).filter(Doctor.verification_status=='approved').distinct().all()
        specialties_list = [s[0] for s in db_specialties if s[0]]
    except Exception:
        specialties_list = []
        
    standard_list = ["General Physician", "Pediatrician", "Cardiologist", "Dermatologist", "Orthopedic", "Gynecologist", "Dentist", "ENT Specialist", "Neurologist", "Ophthalmologist"]
    for s in standard_list:
        if s not in specialties_list:
            specialties_list.append(s)
            
    return jsonify(specialties_list), 200

@common_bp.route('/cities', methods=['GET'])
def get_cities():
    """
    Returns list of cities where we have active registered doctors.
    """
    try:
        db_cities = db.session.query(Doctor.city).filter(Doctor.verification_status=='approved').distinct().all()
        cities_list = [c[0] for c in db_cities if c[0]]
    except Exception:
        cities_list = []
        
    standard_cities = ["Hyderabad", "Chennai", "Coimbatore", "Madurai", "Trichy", "Vijayawada", "Visakhapatnam", "Bangalore"]
    for c in standard_cities:
        if c not in cities_list:
            cities_list.append(c)
            
    return jsonify(cities_list), 200

@common_bp.route('/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    email = get_jwt_identity()
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"msg": "User not found"}), 404
        
    notifs = Notification.query.filter_by(user_id=user.id).order_by(Notification.created_at.desc()).all()
    return jsonify([n.to_dict() for n in notifs]), 200

@common_bp.route('/notifications/<int:notif_id>/read', methods=['PATCH'])
@jwt_required()
def mark_notification_read(notif_id):
    email = get_jwt_identity()
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"msg": "User not found"}), 404
        
    notif = Notification.query.filter_by(id=notif_id, user_id=user.id).first()
    if not notif:
        return jsonify({"msg": "Notification not found"}), 404
        
    try:
        notif.is_read = True
        db.session.commit()
        return jsonify({"msg": "Notification marked as read", "notification": notif.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Failed to update notification", "error": str(e)}), 500

@common_bp.route('/emergency-contacts', methods=['GET'])
def get_emergency_contacts():
    """
    Returns default emergency helpline numbers and optionally searches nearest 
    available doctors who offer home visits and are live status 'available'.
    """
    lat = request.args.get('lat', type=float)
    lng = request.args.get('lng', type=float)
    
    helplines = {
        "ambulance": "108",
        "medical_helpline": "104",
        "police": "100",
        "emergency_services": "112"
    }
    
    response = {
        "helplines": helplines,
        "nearest_doctors": []
    }
    
    if lat is not None and lng is not None:
        # Search for approved, available, home-visit-enabled doctors
        available_docs = Doctor.query.filter_by(
            verification_status='approved',
            availability_status='available',
            is_home_visit_enabled=True
        ).all()
        
        nearest_list = []
        for doc in available_docs:
            if doc.latitude is not None and doc.longitude is not None:
                dist = GPSService.haversine_distance(lat, lng, doc.latitude, doc.longitude)
                d_dict = doc.to_dict()
                d_dict['distance_km'] = round(dist, 2)
                nearest_list.append(d_dict)
                
        nearest_list.sort(key=lambda x: x.get('distance_km', float('inf')))
        response['nearest_doctors'] = nearest_list[:5] # Return nearest 5
        
    return jsonify(response), 200
