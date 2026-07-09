import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import { UserPlus, ShieldAlert, CheckCircle, MapPin, Upload } from 'lucide-react';
import { api } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [role, setRole] = useState('patient'); // 'patient' or 'doctor'
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Common Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  // Patient Fields
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  // Doctor Fields
  const [specialty, setSpecialty] = useState('General Physician');
  const [qualifications, setQualifications] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [consultationFee, setConsultationFee] = useState('0');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [homeVisit, setHomeVisit] = useState(false);
  
  // Doctor files
  const [licenseFile, setLicenseFile] = useState(null);
  const [profileImageFile, setProfileImageFile] = useState(null);

  // Fetch coordinates on focus/load
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude.toString());
          setLongitude(position.coords.longitude.toString());
        },
        (err) => console.log("Geolocation read rejected", err)
      );
    }
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const formData = new FormData();
    
    // Append common parameters
    formData.append('role', role);
    formData.append('name', name);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('phone', phone);
    if (latitude) formData.append('latitude', latitude);
    if (longitude) formData.append('longitude', longitude);

    if (role === 'patient') {
      formData.append('dob', dob);
      formData.append('gender', gender);
      formData.append('blood_group', bloodGroup);
      formData.append('emergency_contact_name', emergencyName);
      formData.append('emergency_contact_phone', emergencyPhone);
    } else {
      formData.append('specialty', specialty);
      formData.append('qualifications', qualifications);
      formData.append('license_number', licenseNumber);
      formData.append('experience_years', experienceYears);
      formData.append('consultation_fee', consultationFee);
      formData.append('city', city);
      formData.append('pincode', pincode);
      formData.append('address', address);
      formData.append('is_home_visit_enabled', homeVisit.toString());
      
      if (licenseFile) {
        formData.append('license_document', licenseFile);
      }
      if (profileImageFile) {
        formData.append('profile_image', profileImageFile);
      }
    }

    try {
      await register(formData, true);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Registration failed. Check inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md w-full mx-auto py-12 px-4">
        <div className="glass-panel rounded-3xl p-8 shadow-xl text-center space-y-6">
          <div className="inline-flex p-3.5 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
            <CheckCircle size={36} />
          </div>
          <h2 className="text-2xl font-black">Registration Successful!</h2>
          <p className="text-sm font-light text-slate-500 leading-relaxed dark:text-slate-400">
            {role === 'doctor' 
              ? 'Your medical registration has been logged. Admin verification is required before your profile becomes active in search listings. We will alert you via SMS/WhatsApp once review completes.'
              : 'Your patient account is ready. Log in to start finding doctors and request clinic or home consultation services.'}
          </p>
          <Link
            to="/login"
            className="block w-full rounded-2xl btn-medical py-3 font-bold text-sm shadow-md"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl w-full mx-auto py-8 px-4">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3.5 rounded-2xl bg-medical-50 dark:bg-medical-950/20 text-medical-600 dark:text-medical-400">
            <UserPlus size={26} />
          </div>
          <h2 className="text-2xl font-black tracking-tight">{t('nav_register')}</h2>
          <p className="text-xs font-light text-slate-400 dark:text-slate-500">
            Join Local DOC as a Patient or Healthcare Provider
          </p>
        </div>

        {/* Role Toggle Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl dark:bg-slate-800">
          <button
            type="button"
            onClick={() => { setRole('patient'); setError(''); }}
            className={`py-2 text-xs font-extrabold rounded-xl transition-all ${
              role === 'patient' 
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Patient Account
          </button>
          <button
            type="button"
            onClick={() => { setRole('doctor'); setError(''); }}
            className={`py-2 text-xs font-extrabold rounded-xl transition-all ${
              role === 'doctor' 
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Doctor / Provider
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 text-red-600 text-xs font-semibold dark:bg-red-950/20 dark:text-red-400 border border-red-100/50 dark:border-red-900/20">
            <ShieldAlert size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Phone</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+919876543210"
                className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Capture Geolocation display */}
          <div className="flex gap-2 items-center bg-slate-50 border border-slate-100 rounded-xl p-2 px-3 text-[11px] font-semibold text-slate-500 dark:bg-slate-800/40 dark:border-slate-800 dark:text-slate-400">
            <MapPin size={14} className="text-medical-500" />
            <span>GPS Coordinates: {latitude && longitude ? `${latitude}, ${longitude}` : 'Determining Location...'}</span>
          </div>

          {/* Role-Specific Fields */}
          {role === 'patient' ? (
            <div className="border-t border-slate-100 pt-4 space-y-4 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patient Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DOB</label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:bg-slate-800"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Blood Group</label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:bg-slate-800"
                  >
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Emergency Contact Name</label>
                  <input
                    type="text"
                    required
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    placeholder="Relative/Friend Name"
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Emergency Contact Phone</label>
                  <input
                    type="tel"
                    required
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    placeholder="+919876543211"
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="border-t border-slate-100 pt-4 space-y-4 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Doctor Credentials</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Specialty</label>
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:bg-slate-800"
                  >
                    <option value="General Physician">General Physician</option>
                    <option value="Pediatrician">Pediatrician</option>
                    <option value="Cardiologist">Cardiologist</option>
                    <option value="Dermatologist">Dermatologist</option>
                    <option value="Orthopedic">Orthopedic</option>
                    <option value="Gynecologist">Gynecologist</option>
                    <option value="Dentist">Dentist</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Exp (Years)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fee (INR)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={consultationFee}
                    onChange={(e) => setConsultationFee(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">License Number</label>
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="MCI-998877"
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Qualifications</label>
                  <input
                    type="text"
                    required
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    placeholder="MBBS, MD"
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Clinic Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Room 102, Health Center"
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Hyderabad"
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pincode</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="500001"
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3.5 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
                  />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="homeVisitOpt"
                    checked={homeVisit}
                    onChange={(e) => setHomeVisit(e.target.checked)}
                    className="h-4 w-4 rounded text-medical-600 outline-none"
                  />
                  <label htmlFor="homeVisitOpt" className="text-xs font-semibold text-slate-600 dark:text-slate-350 cursor-pointer">
                    Offer Home Visit Service
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Upload size={12} /> License Document (PDF / Image)
                  </label>
                  <input
                    type="file"
                    required
                    accept=".pdf,image/*"
                    onChange={(e) => setLicenseFile(e.target.files[0])}
                    className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-medical-50 file:text-medical-700 hover:file:bg-medical-100"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Upload size={12} /> Profile Photo
                  </label>
                  <input
                    type="file"
                    required
                    accept="image/*"
                    onChange={(e) => setProfileImageFile(e.target.files[0])}
                    className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-medical-50 file:text-medical-700 hover:file:bg-medical-100"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl btn-medical py-3.5 font-bold text-sm shadow-md mt-6"
          >
            {submitting ? 'Registering...' : t('nav_register')}
          </button>
        </form>

        <div className="border-t border-slate-100 pt-4 text-center text-xs dark:border-slate-800">
          <span className="text-slate-400">Already have an account? </span>
          <Link to="/login" className="font-bold text-medical-600 hover:underline dark:text-medical-400">
            {t('nav_login')}
          </Link>
        </div>
      </div>
    </div>
  );
}
