import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';
import { api } from '../services/api';
import MapView from '../components/MapView';
import RatingStars from '../components/RatingStars';
import { Phone, MessageCircle, Calendar, MapPin, ShieldCheck, ArrowLeft, CheckCircle } from 'lucide-react';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

export default function DoctorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');

  // Review state
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  // Complaint state
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintMsg, setComplaintMsg] = useState('');

  // Booking state
  const [bookingType, setBookingType] = useState('clinic');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingMsg, setBookingMsg] = useState('');

  useEffect(() => {
    loadDoctor();
  }, [id]);

  async function loadDoctor() {
    setLoading(true);
    try {
      const data = await api.patient.getDoctorProfile(id);
      setDoctor(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    setReviewMsg('');
    try {
      await api.patient.addReview(id, rating, reviewText);
      setReviewMsg('success');
      setReviewText('');
      loadDoctor();
    } catch (err) {
      alert(err.message || 'Failed to submit review');
    }
  }

  async function handleSubmitComplaint(e) {
    e.preventDefault();
    setComplaintMsg('');
    if (!complaintDesc.trim()) {
      alert('Please describe the issue');
      return;
    }
    try {
      await api.patient.fileComplaint(id, complaintDesc);
      setComplaintMsg('success');
      setComplaintDesc('');
    } catch (err) {
      alert(err.message || 'Failed to file complaint');
    }
  }

  async function handleBookAppointment(e) {
    e.preventDefault();
    setBookingMsg('');
    if (!bookingDate || !bookingTime) {
      alert('Please fill in date and time');
      return;
    }
    try {
      await api.patient.bookAppointment({
        doctor_id: parseInt(id),
        appointment_type: bookingType,
        appointment_date: bookingDate,
        appointment_time: bookingTime,
        patient_notes: bookingNotes
      });
      setBookingMsg('success');
    } catch (err) {
      alert(err.message || 'Failed to book appointment');
    }
  }

  function getImageUrl(url) {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${API_BASE}${url}`;
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-medical-500 border-t-transparent mx-auto" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-slate-500">Doctor not found or profile pending review.</p>
        <button onClick={() => navigate('/dashboard/patient')} className="text-medical-600 font-bold text-sm">
          Back to Search
        </button>
      </div>
    );
  }

  const tabs = [
    { id: 'details', label: t('tab_details') },
    { id: 'reviews', label: t('tab_reviews') },
    { id: 'book', label: t('book_title') },
    { id: 'complaint', label: t('tab_complaint') }
  ];

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate('/dashboard/patient')}
        className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-medical-600"
      >
        <ArrowLeft size={14} /> Back to Search
      </button>

      {/* Profile Header */}
      <section className="glass-panel rounded-3xl p-6 border border-slate-100 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row gap-6">
          <img
            src={getImageUrl(doctor.profile_image_url) || `https://api.dicebear.com/7.x/adventurer/svg?seed=${doctor.user_details?.name}`}
            alt={doctor.user_details?.name}
            className="w-24 h-24 rounded-2xl object-cover bg-medical-50 border border-slate-100 dark:border-slate-700"
          />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                {doctor.user_details?.name}
              </h1>
              {doctor.is_verified && (
                <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-black text-blue-600 dark:bg-blue-950/20 dark:text-blue-400">
                  <ShieldCheck size={12} /> {t('badge_verified')}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">{doctor.specialty} • {doctor.experience_years} {t('experience_yrs')}</p>
            <p className="text-xs text-slate-400">{doctor.qualifications}</p>
            <div className="flex items-center gap-2">
              <RatingStars rating={Math.round(doctor.average_rating)} size={16} />
              <span className="text-sm font-bold text-slate-600">{doctor.average_rating} {t('rating_average')}</span>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`tel:${doctor.user_details?.phone}`}
                className="flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <Phone size={14} /> {t('phone')}
              </a>
              <a
                href={`https://wa.me/${(doctor.user_details?.phone || '').replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400"
              >
                <MessageCircle size={14} /> {t('btn_whatsapp')}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
        {tabs.map(({ id: tabId, label }) => (
          <button
            key={tabId}
            onClick={() => setActiveTab(tabId)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === tabId
                ? 'bg-medical-600 text-white'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Details Tab */}
      {activeTab === 'details' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="glass-panel rounded-2xl p-4 space-y-2">
              <div className="flex justify-between"><span className="text-slate-400">{t('fee')}</span><span className="font-bold">₹{doctor.consultation_fee}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Status</span><span className="font-bold capitalize">{doctor.availability_status}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Home Visits</span><span className="font-bold">{doctor.is_home_visit_enabled ? 'Yes' : 'No'}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t('languages')}</span><span className="font-bold">{(doctor.languages || []).join(', ')}</span></div>
            </div>
            <div className="glass-panel rounded-2xl p-4 space-y-2">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <div className="font-bold">{doctor.address}</div>
                  <div className="text-slate-400">{doctor.city} - {doctor.pincode}</div>
                </div>
              </div>
            </div>
          </div>

          {doctor.latitude && doctor.longitude && (
            <MapView
              doctors={[doctor]}
              patientLocation={null}
            />
          )}
        </section>
      )}

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <section className="space-y-6">
          {(!doctor.reviews_list || doctor.reviews_list.length === 0) ? (
            <p className="text-sm text-slate-400 text-center py-6">{t('no_reviews')}</p>
          ) : (
            <div className="space-y-3">
              {doctor.reviews_list.map((rev) => (
                <div key={rev.id} className="glass-panel rounded-2xl p-4 border border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{rev.patient_name}</span>
                    <RatingStars rating={rev.rating} size={12} />
                  </div>
                  {rev.review_text && <p className="text-slate-500 mt-2 italic">"{rev.review_text}"</p>}
                  <span className="text-[10px] text-slate-400 mt-1 block">{rev.created_at}</span>
                </div>
              ))}
            </div>
          )}

          <div className="glass-panel rounded-2xl p-5 border border-slate-100 dark:border-slate-800 space-y-4">
            <h4 className="text-sm font-bold">{t('write_review')}</h4>
            {reviewMsg === 'success' ? (
              <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold">
                <CheckCircle size={18} /> Review submitted successfully!
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-500 uppercase tracking-wider">{t('label_rating')}</label>
                  <div className="mt-1">
                    <RatingStars rating={rating} onRatingChange={setRating} size={20} />
                  </div>
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase tracking-wider">{t('label_review_text')}</label>
                  <textarea
                    rows="3"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    className="w-full mt-1 rounded-xl border border-slate-200 bg-transparent py-2 px-3 outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-250 resize-none"
                  />
                </div>
                <button type="submit" className="rounded-xl btn-medical px-6 py-2 font-bold text-white text-xs">
                  {t('btn_submit_review')}
                </button>
              </form>
            )}
          </div>
        </section>
      )}

      {/* Book Tab */}
      {activeTab === 'book' && (
        <section className="glass-panel rounded-2xl p-6 border border-slate-100 dark:border-slate-800 max-w-md">
          {bookingMsg === 'success' ? (
            <div className="flex flex-col items-center py-6 text-center text-emerald-600 space-y-2">
              <CheckCircle size={32} />
              <p className="text-sm font-semibold">{t('success_booking')}</p>
            </div>
          ) : (
            <form onSubmit={handleBookAppointment} className="space-y-4 text-xs">
              <h4 className="text-sm font-bold flex items-center gap-2">
                <Calendar size={16} /> {t('book_title')}
              </h4>

              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setBookingType('clinic')}
                  className={`py-1.5 font-bold rounded-lg ${bookingType === 'clinic' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'}`}
                >
                  {t('visit_clinic')}
                </button>
                <button
                  type="button"
                  disabled={!doctor.is_home_visit_enabled}
                  onClick={() => setBookingType('home')}
                  className={`py-1.5 font-bold rounded-lg disabled:opacity-30 ${bookingType === 'home' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'}`}
                >
                  {t('visit_home')}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Date</label>
                  <input type="date" required value={bookingDate} onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full mt-1 rounded-xl border border-slate-200 bg-transparent py-2 px-3 outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-250" />
                </div>
                <div>
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Time</label>
                  <input type="text" required placeholder="10:30 AM" value={bookingTime} onChange={(e) => setBookingTime(e.target.value)}
                    className="w-full mt-1 rounded-xl border border-slate-200 bg-transparent py-2 px-3 outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-250" />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-500 uppercase tracking-wider">Notes</label>
                <textarea rows="3" value={bookingNotes} onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder={t('placeholder_notes')}
                  className="w-full mt-1 rounded-xl border border-slate-200 bg-transparent py-2 px-3 outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-250 resize-none" />
              </div>

              <button type="submit" className="w-full rounded-xl btn-medical py-2.5 font-bold text-white text-xs">
                {t('btn_confirm_booking')}
              </button>
            </form>
          )}
        </section>
      )}

      {/* Complaint Tab */}
      {activeTab === 'complaint' && (
        <section className="glass-panel rounded-2xl p-6 border border-slate-100 dark:border-slate-800 max-w-md">
          {complaintMsg === 'success' ? (
            <div className="flex flex-col items-center py-6 text-center text-emerald-600 space-y-2">
              <CheckCircle size={32} />
              <p className="text-sm font-semibold">Complaint filed successfully. Admin will review it.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmitComplaint} className="space-y-4 text-xs">
              <h4 className="text-sm font-bold">{t('btn_file_complaint')}</h4>
              <div>
                <label className="font-bold text-slate-500 uppercase tracking-wider">{t('label_complaint_desc')}</label>
                <textarea
                  rows="4"
                  required
                  value={complaintDesc}
                  onChange={(e) => setComplaintDesc(e.target.value)}
                  className="w-full mt-1 rounded-xl border border-slate-200 bg-transparent py-2 px-3 outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-250 resize-none"
                />
              </div>
              <button type="submit" className="rounded-xl bg-red-600 hover:bg-red-700 px-6 py-2 font-bold text-white text-xs">
                {t('btn_file_complaint')}
              </button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
