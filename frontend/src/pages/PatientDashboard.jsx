import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import MapView from '../components/MapView';
import RatingStars from '../components/RatingStars';
import { Search, MapPin, Phone, MessageCircle, Calendar, CheckCircle, FileText } from 'lucide-react';

export default function PatientDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Search filter states
  const [specialties, setSpecialties] = useState([]);
  const [cities, setCities] = useState([]);
  
  const [specialty, setSpecialty] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [homeVisit, setHomeVisit] = useState(false);
  const [useGPS, setUseGPS] = useState(false);
  
  const [coords, setCoords] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking modal state
  const [bookingDoc, setBookingDoc] = useState(null);
  const [bookingType, setBookingType] = useState('clinic');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingMsg, setBookingMsg] = useState('');

  useEffect(() => {
    loadFilters();
    fetchDoctors();
    fetchAppointments();
  }, []);

  async function loadFilters() {
    try {
      const sp = await api.common.getSpecialties();
      const ct = await api.common.getCities();
      setSpecialties(sp);
      setCities(ct);
    } catch (e) {
      console.error(e);
    }
  }

  // Handle GPS location acquisition
  useEffect(() => {
    if (useGPS) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const currentCoords = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            };
            setCoords(currentCoords);
            fetchDoctors(currentCoords);
          },
          (err) => {
            console.error("GPS access blocked", err);
            setUseGPS(false);
            alert("Please enable location services in your browser.");
          }
        );
      }
    } else {
      setCoords(null);
      fetchDoctors(null);
    }
  }, [useGPS]);

  async function fetchDoctors(gpsCoords = coords) {
    setLoading(true);
    try {
      const params = {
        specialty,
        city,
        pincode,
        home_visit: homeVisit ? 'true' : ''
      };
      
      if (gpsCoords) {
        params.lat = gpsCoords.lat;
        params.lng = gpsCoords.lng;
        params.max_distance = 25.0; // 25km radius
      }

      const list = await api.patient.searchDoctors(params);
      setDoctors(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function fetchAppointments() {
    try {
      const list = await api.patient.getAppointments();
      setAppointments(list);
    } catch (e) {
      console.error(e);
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  const openBookingModal = (doc) => {
    setBookingDoc(doc);
    setBookingMsg('');
    setBookingDate('');
    setBookingTime('');
    setBookingNotes('');
    setBookingType('clinic');
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    setBookingMsg('');
    
    if (!bookingDate || !bookingTime) {
      alert("Please fill in the appointment date and time.");
      return;
    }

    try {
      await api.patient.bookAppointment({
        doctor_id: bookingDoc.id,
        appointment_type: bookingType,
        appointment_date: bookingDate,
        appointment_time: bookingTime,
        patient_notes: bookingNotes
      });
      setBookingMsg('success');
      fetchAppointments();
      setTimeout(() => setBookingDoc(null), 1500);
    } catch (err) {
      alert(err.message || 'Failed to request appointment.');
    }
  };

  return (
    <div className="space-y-10">
      
      {/* Header Info */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black">{t('search_title')}</h1>
          <p className="text-xs font-light text-slate-400 dark:text-slate-500 mt-0.5">
            Locate approved healthcare providers in your district
          </p>
        </div>
        <Link 
          to="/emergency" 
          className="rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white hover:bg-red-700 shadow-md shadow-red-500/20"
        >
          🚨 Quick Emergency Contact
        </Link>
      </section>

      {/* Advanced Filter Search Box */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-100 dark:border-slate-800">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('label_specialty')}</label>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-transparent py-2.5 px-3 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:bg-slate-850"
              >
                <option value="">All Specialties</option>
                {specialties.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('label_city')}</label>
              <select
                value={city}
                disabled={useGPS}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-transparent py-2.5 px-3 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:bg-slate-850 disabled:opacity-50"
              >
                <option value="">All Cities</option>
                {cities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('label_pincode')}</label>
              <input
                type="text"
                value={pincode}
                disabled={useGPS}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="e.g. 500001"
                className="w-full rounded-xl border border-slate-200 bg-transparent py-2.5 px-3 text-xs outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200 disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-350 cursor-pointer">
                <input
                  type="checkbox"
                  checked={homeVisit}
                  onChange={(e) => setHomeVisit(e.target.checked)}
                  className="h-4 w-4 rounded text-medical-600 outline-none"
                />
                {t('toggle_home_visit')}
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-350 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useGPS}
                  onChange={(e) => setUseGPS(e.target.checked)}
                  className="h-4 w-4 rounded text-medical-600 outline-none"
                />
                {t('label_nearby')} (25km)
              </label>
            </div>

            <button
              type="submit"
              className="rounded-xl btn-medical px-6 py-2.5 text-xs font-bold flex items-center gap-2"
            >
              <Search size={14} />
              {t('btn_search')}
            </button>
          </div>
        </form>
      </section>

      {/* MapView Display */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <MapPin size={16} /> Interactive Map Directory
        </h3>
        <MapView
          doctors={doctors}
          patientLocation={coords}
          onSelectDoctor={(id) => navigate(`/doctor/${id}`)}
        />
      </section>

      {/* Doctors Grid Search Result */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
          Search Results ({doctors.length})
        </h3>
        
        {loading ? (
          <div className="py-12 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-medical-500 border-t-transparent mx-auto"></div>
            <p className="text-xs text-slate-400 mt-2">Loading medical listings...</p>
          </div>
        ) : doctors.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center text-sm font-light text-slate-450">
            {t('no_doctors_found')}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {doctors.map((doc) => (
              <div 
                key={doc.id} 
                className="glass-panel rounded-2xl p-5 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4"
              >
                {/* Doctor Header info card */}
                <div className="flex gap-4 items-start">
                  <img
                    src={doc.profile_image_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${doc.user_details?.name}`}
                    alt={doc.user_details?.name}
                    className="w-14 h-14 rounded-2xl object-cover bg-medical-50 border border-slate-100 dark:border-slate-700"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">
                        {doc.user_details?.name}
                      </h4>
                      {doc.is_verified && (
                        <span 
                          className="inline-flex rounded-md bg-blue-50 px-1.5 py-0.5 text-[9px] font-black text-blue-600 dark:bg-blue-950/20 dark:text-blue-400"
                          title="Credentials Verified"
                        >
                          ✓ verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{doc.specialty} • {doc.experience_years} {t('experience_yrs')}</p>
                    <div className="flex items-center gap-2">
                      <RatingStars rating={Math.round(doc.average_rating)} size={13} />
                      <span className="text-[11px] font-bold text-slate-500">({doc.average_rating})</span>
                    </div>
                  </div>
                </div>

                {/* Timings, Address, Status and Fee */}
                <div className="text-xs space-y-1.5 text-slate-500 dark:text-slate-400 border-t border-slate-50 dark:border-slate-800/40 pt-3">
                  <div className="flex justify-between">
                    <span>Availability Status:</span>
                    <span className={`font-bold capitalize ${
                      doc.availability_status === 'available' ? 'text-emerald-500' :
                      doc.availability_status === 'busy' ? 'text-amber-500' : 'text-slate-400'
                    }`}>
                      {doc.availability_status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Visit Options:</span>
                    <span>
                      Clinic Visit {doc.is_home_visit_enabled && ' & Home Visit'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Consultation Fee:</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">₹{doc.consultation_fee}</span>
                  </div>
                  {doc.distance_km && (
                    <div className="flex justify-between text-indigo-500 font-semibold">
                      <span>Proximity:</span>
                      <span>{doc.distance_km} km away</span>
                    </div>
                  )}
                </div>

                {/* Click-to-call / WhatsApp / Book buttons */}
                <div className="flex gap-2 pt-2 border-t border-slate-50 dark:border-slate-800/40">
                  <a
                    href={`tel:${doc.phone || doc.user_details?.phone}`}
                    className="flex-1 rounded-xl border border-slate-100 hover:bg-slate-50 py-2.5 text-center flex items-center justify-center gap-1.5 text-xs font-bold text-slate-650 dark:border-slate-850 dark:hover:bg-slate-800 dark:text-slate-300"
                    title="Click to Call"
                  >
                    <Phone size={14} /> Call
                  </a>
                  <a
                    href={`https://wa.me/${(doc.phone || doc.user_details?.phone || '').replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 rounded-xl border border-emerald-100 bg-emerald-50/20 hover:bg-emerald-50/50 py-2.5 text-center flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-600 dark:border-emerald-950/20 dark:bg-emerald-950/10 dark:text-emerald-400"
                    title="WhatsApp Chat"
                  >
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                  <button
                    onClick={() => openBookingModal(doc)}
                    className="flex-[1.5] rounded-xl btn-medical py-2.5 text-center flex items-center justify-center gap-1.5 text-xs font-bold shadow-md shadow-medical-500/10"
                  >
                    <Calendar size={14} /> {t('book_title')}
                  </button>
                  <button
                    onClick={() => navigate(`/doctor/${doc.id}`)}
                    className="p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 text-slate-550 dark:border-slate-850 dark:hover:bg-slate-800 dark:text-slate-400"
                    title="Read Reviews & View Location"
                  >
                    <FileText size={14} />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </section>

      {/* Appointment History Logs */}
      <section className="space-y-4 border-t border-slate-100 pt-8 dark:border-slate-850">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
          Appointment Request History
        </h3>

        {appointments.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-450 font-light border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            You haven't requested any appointments yet.
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <div 
                key={appt.id}
                className="glass-panel rounded-2xl p-4 border border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 dark:text-slate-250">
                      {appt.doctor?.user_details?.name}
                    </span>
                    <span className="text-[10px] text-slate-400">({appt.doctor?.specialty})</span>
                  </div>
                  <div className="text-slate-550 dark:text-slate-450 mt-1 space-x-3">
                    <span>📅 {appt.appointment_date}</span>
                    <span>⏰ {appt.appointment_time}</span>
                    <span className="font-semibold capitalize text-indigo-500">[{appt.appointment_type} visit]</span>
                  </div>
                  {appt.patient_notes && (
                    <p className="text-slate-400 italic font-light mt-1 max-w-md">Notes: "{appt.patient_notes}"</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    appt.status === 'pending' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400' :
                    appt.status === 'accepted' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-450' :
                    appt.status === 'completed' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' :
                    'bg-red-50 text-red-650 dark:bg-red-950/20 dark:text-red-400'
                  }`}>
                    {appt.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Booking Dialog Modal Widget */}
      {bookingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-2xl relative space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {t('book_title')} with {bookingDoc.user_details?.name}
            </h3>
            
            {bookingMsg === 'success' ? (
              <div className="flex flex-col items-center py-6 text-center text-emerald-600 space-y-2 dark:text-emerald-400">
                <CheckCircle size={32} />
                <p className="text-sm font-semibold">{t('success_booking')}</p>
              </div>
            ) : (
              <form onSubmit={handleBookAppointment} className="space-y-4 text-xs">
                
                {/* Clinic vs Home toggle */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Consultation Type</label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setBookingType('clinic')}
                      className={`py-1.5 font-bold rounded-lg ${bookingType === 'clinic' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'}`}
                    >
                      Clinic Visit
                    </button>
                    <button
                      type="button"
                      disabled={!bookingDoc.is_home_visit_enabled}
                      onClick={() => setBookingType('home')}
                      className={`py-1.5 font-bold rounded-lg disabled:opacity-30 ${bookingType === 'home' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'}`}
                    >
                      Home Visit {!bookingDoc.is_home_visit_enabled && '(Unavailable)'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 uppercase tracking-wider">Date</label>
                    <input
                      type="date"
                      required
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3 outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-250"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 uppercase tracking-wider">Time</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 10:30 AM"
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3 outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-250"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Symptoms / Notes (Optional)</label>
                  <textarea
                    rows="3"
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder={t('placeholder_notes')}
                    className="w-full rounded-xl border border-slate-200 bg-transparent py-2 px-3 outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-250 resize-none"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingDoc(null)}
                    className="flex-1 rounded-xl bg-slate-100 hover:bg-slate-200 py-2.5 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-750"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl btn-medical py-2.5 font-bold text-white shadow-md"
                  >
                    Confirm Request
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
