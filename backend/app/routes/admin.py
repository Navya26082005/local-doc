from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User, Patient, Doctor, Appointment, Complaint, Review
from app.services.notification import NotificationService

admin_bp = Blueprint('admin', __name__)

def check_admin(email):
    user = User.query.filter_by(email=email).first()
    return user and user.role == 'admin'

@admin_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    email = get_jwt_identity()
    if not check_admin(email):
        return jsonify({"msg": "Admin role required"}), 403
        
    total_patients = Patient.query.count()
    total_doctors = Doctor.query.count()
    pending_doctors = Doctor.query.filter_by(verification_status='pending').count()
    approved_doctors = Doctor.query.filter_by(verification_status='approved').count()
    rejected_doctors = Doctor.query.filter_by(verification_status='rejected').count()
    
    total_appointments = Appointment.query.count()
    completed_appointments = Appointment.query.filter_by(status='completed').count()
    pending_appointments = Appointment.query.filter_by(status='pending').count()
    
    open_complaints = Complaint.query.filter_by(status='pending').count()
    
    return jsonify({
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "pending_doctors": pending_doctors,
        "approved_doctors": approved_doctors,
        "rejected_doctors": rejected_doctors,
        "total_appointments": total_appointments,
        "completed_appointments": completed_appointments,
        "pending_appointments": pending_appointments,
        "open_complaints": open_complaints
    }), 200

@admin_bp.route('/doctors', methods=['GET'])
@jwt_required()
def get_all_doctors():
    email = get_jwt_identity()
    if not check_admin(email):
        return jsonify({"msg": "Admin role required"}), 403
        
    status = request.args.get('status')
    if status:
        docs = Doctor.query.filter_by(verification_status=status).all()
    else:
        docs = Doctor.query.all()
        
    return jsonify([d.to_dict() for d in docs]), 200

@admin_bp.route('/doctors/<int:doctor_id>/verify', methods=['POST'])
@jwt_required()
def verify_doctor(doctor_id):
    email = get_jwt_identity()
    if not check_admin(email):
        return jsonify({"msg": "Admin role required"}), 403
        
    data = request.get_json() or {}
    status = data.get('status') # 'approved' or 'rejected'
    
    if status not in ['approved', 'rejected']:
        return jsonify({"msg": "Invalid status code. Choose 'approved' or 'rejected'"}), 400
        
    doc = Doctor.query.get(doctor_id)
    if not doc:
        return jsonify({"msg": "Doctor profile not found"}), 404
        
    try:
        doc.verification_status = status
        doc.is_verified = (status == 'approved')
        db.session.commit()
        
        # Notify the Doctor
        doctor_user = doc.user
        notif_msg = f"Your profile status has been updated to {status} by the admin."
        NotificationService.dispatch_all(doctor_user, "Verification Status Updated", notif_msg)
        
        return jsonify({"msg": f"Doctor status updated to {status}", "doctor": doc.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Failed verification process", "error": str(e)}), 500

@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def get_users_list():
    email = get_jwt_identity()
    if not check_admin(email):
        return jsonify({"msg": "Admin role required"}), 403
        
    users = User.query.filter(User.role != 'admin').all()
    return jsonify([u.to_dict() for u in users]), 200

@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    email = get_jwt_identity()
    if not check_admin(email):
        return jsonify({"msg": "Admin role required"}), 403
        
    user = User.query.get(user_id)
    if not user:
        return jsonify({"msg": "User not found"}), 404
        
    if user.role == 'admin':
        return jsonify({"msg": "Cannot delete admin users"}), 403
        
    try:
        db.session.delete(user)
        db.session.commit()
        return jsonify({"msg": "User deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Failed to delete user", "error": str(e)}), 500

@admin_bp.route('/complaints', methods=['GET'])
@jwt_required()
def get_complaints():
    email = get_jwt_identity()
    if not check_admin(email):
        return jsonify({"msg": "Admin role required"}), 403
        
    status = request.args.get('status')
    if status:
        complaints = Complaint.query.filter_by(status=status).order_by(Complaint.created_at.desc()).all()
    else:
        complaints = Complaint.query.order_by(Complaint.created_at.desc()).all()
        
    return jsonify([c.to_dict() for c in complaints]), 200

@admin_bp.route('/complaints/<int:complaint_id>/resolve', methods=['POST'])
@jwt_required()
def resolve_complaint(complaint_id):
    email = get_jwt_identity()
    if not check_admin(email):
        return jsonify({"msg": "Admin role required"}), 403
        
    comp = Complaint.query.get(complaint_id)
    if not comp:
        return jsonify({"msg": "Complaint not found"}), 404
        
    try:
        comp.status = 'resolved'
        db.session.commit()
        return jsonify({"msg": "Complaint marked as resolved", "complaint": comp.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Failed to resolve complaint", "error": str(e)}), 500
