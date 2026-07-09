const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('localdoc_token');
  
  // Set default headers
  const headers = { ...options.headers };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Do not set Content-Type if we're sending FormData (multipart/form-data)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  
  const config = {
    ...options,
    headers
  };
  
  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.msg || errorData.error || 'API Request failed');
  }
  
  return response.json();
}

export const api = {
  // Auth endpoints
  auth: {
    login: (email, password) => 
      apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      }),
      
    register: (formData, isMultipart = false) => 
      apiFetch('/auth/register', {
        method: 'POST',
        body: isMultipart ? formData : JSON.stringify(formData)
      }),
      
    me: () => 
      apiFetch('/auth/me')
  },
  
  // Patient endpoints
  patient: {
    searchDoctors: (params = {}) => {
      const query = new URLSearchParams();
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
          query.append(key, params[key]);
        }
      });
      return apiFetch(`/patient/doctors?${query.toString()}`);
    },
    
    getDoctorProfile: (id) => 
      apiFetch(`/patient/doctors/${id}`),
      
    bookAppointment: (data) => 
      apiFetch('/patient/appointments', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
      
    getAppointments: () => 
      apiFetch('/patient/appointments'),
      
    addReview: (doctorId, rating, reviewText) => 
      apiFetch(`/patient/doctors/${doctorId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating, review_text: reviewText })
      }),
      
    fileComplaint: (doctorId, description) => 
      apiFetch('/patient/complaints', {
        method: 'POST',
        body: JSON.stringify({ doctor_id: doctorId, description })
      })
  },
  
  // Doctor endpoints
  doctor: {
    updateProfile: (profileData) => 
      apiFetch('/doctor/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
      }),
      
    getAppointments: () => 
      apiFetch('/doctor/appointments'),
      
    updateAppointmentStatus: (apptId, status) => 
      apiFetch(`/doctor/appointments/${apptId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      }),
      
    getStats: () => 
      apiFetch('/doctor/stats')
  },
  
  // Admin endpoints
  admin: {
    getAnalytics: () => 
      apiFetch('/admin/analytics'),
      
    getDoctorsList: (status = '') => 
      apiFetch(`/admin/doctors${status ? `?status=${status}` : ''}`),
      
    verifyDoctor: (doctorId, status) => 
      apiFetch(`/admin/doctors/${doctorId}/verify`, {
        method: 'POST',
        body: JSON.stringify({ status })
      }),
      
    getUsersList: () => 
      apiFetch('/admin/users'),
      
    deleteUser: (userId) => 
      apiFetch(`/admin/users/${userId}`, {
        method: 'DELETE'
      }),
      
    getComplaints: (status = '') => 
      apiFetch(`/admin/complaints${status ? `?status=${status}` : ''}`),
      
    resolveComplaint: (complaintId) => 
      apiFetch(`/admin/complaints/${complaintId}/resolve`, {
        method: 'POST'
      })
  },
  
  // Common/Shared endpoints
  common: {
    getPublicStats: () => 
      apiFetch('/public-stats'),
      
    getSpecialties: () => 
      apiFetch('/specialties'),
      
    getCities: () => 
      apiFetch('/cities'),
      
    getNotifications: () => 
      apiFetch('/notifications'),
      
    markNotificationRead: (id) => 
      apiFetch(`/notifications/${id}/read`, {
        method: 'PATCH'
      }),
      
    getEmergencyContacts: (lat = null, lng = null) => {
      const query = new URLSearchParams();
      if (lat !== null && lng !== null) {
        query.append('lat', lat);
        query.append('lng', lng);
      }
      return apiFetch(`/emergency-contacts?${query.toString()}`);
    }
  }
};
