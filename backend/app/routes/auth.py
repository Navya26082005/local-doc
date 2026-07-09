import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from app import db
from app.models import User, Patient, Doctor
from app.services.storage import StorageService

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Registers a patient or doctor. Supports JSON and multipart form data (for doctor files).
    """
    is_multipart = request.content_type and 'multipart/form-data' in request.content_type
    
    if is_multipart:
        data = request.form.to_dict()
    else:
        data = request.get_json() or {}
        
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')
    phone = data.get('phone')
    role = data.get('role') # 'patient' or 'doctor'
    
    if not all([email, password, name, phone, role]):
        return jsonify({"msg": "Missing credentials. Required: email, password, name, phone, role"}), 400
        
    if role not in ['patient', 'doctor']:
        return jsonify({"msg": "Invalid role specified. Must be 'patient' or 'doctor'"}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({"msg": "Email already exists"}), 409

    try:
        user = User(
            email=email,
            role=role,
            name=name,
            phone=phone,
            language_preference=data.get('language_preference', 'en'),
            theme_preference=data.get('theme_preference', 'light')
        )
        user.set_password(password)
        db.session.add(user)
        db.session.flush() # Populate user.id
        
        if role == 'patient':
            patient = Patient(
                user_id=user.id,
                gender=data.get('gender'),
                blood_group=data.get('blood_group'),
                emergency_contact_name=data.get('emergency_contact_name'),
                emergency_contact_phone=data.get('emergency_contact_phone'),
                latitude=float(data.get('latitude')) if data.get('latitude') else None,
                longitude=float(data.get('longitude')) if data.get('longitude') else None
            )
            db.session.add(patient)
            
        elif role == 'doctor':
            # Fields validation for doctor
            specialty = data.get('specialty')
            qualifications = data.get('qualifications')
            license_number = data.get('license_number')
            city = data.get('city')
            pincode = data.get('pincode')
            address = data.get('address')
            consultation_fee = float(data.get('consultation_fee', 0))
            experience_years = int(data.get('experience_years', 0))
            
            # Timings and languages handling
            timings = data.get('timings')
            if timings and isinstance(timings, str):
                try:
                    timings = json.loads(timings)
                except Exception:
                    timings = {}
            elif not timings:
                timings = {
                    "monday": {"start": "09:00", "end": "17:00"},
                    "tuesday": {"start": "09:00", "end": "17:00"},
                    "wednesday": {"start": "09:00", "end": "17:00"},
                    "thursday": {"start": "09:00", "end": "17:00"},
                    "friday": {"start": "09:00", "end": "17:00"}
                }
                
            languages = data.get('languages')
            if languages and isinstance(languages, str):
                try:
                    languages = json.loads(languages)
                except Exception:
                    languages = [languages]
            elif not languages:
                languages = ['English']
                
            if not all([specialty, qualifications, license_number, city, pincode, address]):
                return jsonify({"msg": "Missing required doctor fields (specialty, qualifications, license_number, address, city, pincode)"}), 400
                
            if Doctor.query.filter_by(license_number=license_number).first():
                return jsonify({"msg": "License number is already registered"}), 409
                
            # Handle document uploads
            license_file = request.files.get('license_document') if is_multipart else None
            profile_img_file = request.files.get('profile_image') if is_multipart else None
            
            license_url = StorageService.save_file(license_file, "licenses") if license_file else None
            profile_img_url = StorageService.save_file(profile_img_file, "profiles") if profile_img_file else None
            
            doctor = Doctor(
                user_id=user.id,
                specialty=specialty,
                qualifications=qualifications,
                license_number=license_number,
                license_document_url=license_url,
                profile_image_url=profile_img_url,
                consultation_fee=consultation_fee,
                experience_years=experience_years,
                timings=timings,
                languages=languages,
                is_verified=False,
                verification_status='pending', # Gated! Must be approved by Admin
                availability_status='available',
                is_home_visit_enabled=data.get('is_home_visit_enabled', 'false').lower() == 'true',
                city=city,
                pincode=pincode,
                address=address,
                latitude=float(data.get('latitude')) if data.get('latitude') else None,
                longitude=float(data.get('longitude')) if data.get('longitude') else None
            )
            db.session.add(doctor)
            
        db.session.commit()
        return jsonify({"msg": "Registration successful", "role": role}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Registration failed", "error": str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({"msg": "Email and password are required"}), 400
        
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"msg": "Invalid email or password"}), 401
        
    # Generate JWT
    access_token = create_access_token(identity=user.email)
    
    response_data = {
        "access_token": access_token,
        "user": user.to_dict()
    }
    
    # Append profile data if patient/doctor
    if user.role == 'patient' and user.patient_profile:
        response_data['profile'] = user.patient_profile.to_dict()
    elif user.role == 'doctor' and user.doctor_profile:
        response_data['profile'] = user.doctor_profile.to_dict()
        
    return jsonify(response_data), 200

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    current_email = get_jwt_identity()
    user = User.query.filter_by(email=current_email).first()
    if not user:
        return jsonify({"msg": "User not found"}), 404
        
    response_data = {
        "user": user.to_dict()
    }
    
    if user.role == 'patient' and user.patient_profile:
        response_data['profile'] = user.patient_profile.to_dict()
    elif user.role == 'doctor' and user.doctor_profile:
        response_data['profile'] = user.doctor_profile.to_dict()
        
    return jsonify(response_data), 200
