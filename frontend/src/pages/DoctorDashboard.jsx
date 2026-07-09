import React, { useState, useEffect } from 'react';
import { useTranslation } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import RatingStars from '../components/RatingStars';
import { Activity, Home, Calendar, CheckCircle, XCircle, Clock, Ban } from 'lucide-react';

export default function DoctorDashboard() {
  const { t } = useTranslation();
  const { profile, updateLocalProfile } = useAuth();

  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState('available');
  const [homeVisitEnabled, setHomeVisitEnabled] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setAvailability(profile.availability_status || 'available');
      setHomeVisitEnabled(profile.is_home_visit_enabled || false);
    }
    loadData();
  }, [profile]);

  async function loadData() {
    setLoading(true);
    try {
      const [statsData, appts] = await Promise.all([
        api.doctor.getStats(),
        api.doctor.getAppointments()
      ]);
      setStats(statsData);
      setAppointments(appts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleProfileUpdate(updates) {
    setSaving(true);
    try {
      const res = await api.doctor.updateProfile(updates);
      if (res.profile) {
        updateLocalProfile(res.profile);
      }
    } catch (e) {
      alert(e.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(newStatus) {
    setAvailability(newStatus);
    await handleProfileUpdate({ availability_status: newStatus });
  }

  async function handleHomeVisitToggle(checked) {
    setHomeVisitEnabled(checked);
    await handleProfileUpdate({ is_home_visit_enabled: checked });
  }

  async function handleAppointmentAction(apptId, status) {
    try {
      await api.doctor.updateAppointmentStatus(apptId, status);
      loadData();
    } catch (e) {
      alert(e.message || 'Failed to update appointment');
    }
  }

  const statusColors = {
    pending: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400',
    accepted: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400',
    completed: 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400',
    rejected: 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400',
    cancelled: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
  };

  if (profile?.verification_status === 'pending') {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-4">
        <Clock size={48} className="mx-auto text-amber-500" />
        <h1 className="text-2xl font-black">Verification Pending</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your profile is under admin review. You will be notified once approved and visible to patients.
        </p>
      </div>
    );
  }

  if (profile?.verification_status === 'rejected') {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-4">
        <Ban size={48} className="mx-auto text-red-500" />
        <h1 className="text-2xl font-black">Profile Rejected</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your registration was not approved. Please contact support for more information.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-black">{t('dr_dash_title')}</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Manage availability, home visits, and appointment requests
        </p>
      </section>

      {/* Stats Cards */}
      {stats && (
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="text-2xl font-extrabold text-medical-600">{stats.total_appointments}</div>
            <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">Total</div>
          </div>
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="text-2xl font-extrabold text-amber-600">{stats.pending_appointments}</div>
            <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">Pending</div>
          </div>
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="text-2xl font-extrabold text-emerald-600">{stats.accepted_appointments}</div>
            <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">Accepted</div>
          </div>
          <div className="glass-panel rounded-2xl p-4 text-center">
            <div className="flex items-center justify-center gap-1">
              <RatingStars rating={Math.round(stats.rating)} size={14} />
              <span className="text-lg font-extrabold text-slate-700 dark:text-slate-300">{stats.rating}</span>
            </div>
            <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">Rating</div>
          </div>
        </section>
      )}

      {/* Availability & Home Visit Controls */}
      <section className="glass-panel rounded-3xl p-6 space-y-5 border border-slate-100 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <Activity size={16} /> {t('dr_status_toggle')}
        </h3>

        <div className="flex flex-wrap gap-2">
          {['available', 'busy', 'offline'].map((status) => (
            <button
              key={status}
              disabled={saving}
              onClick={() => handleStatusChange(status)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                availability === status
                  ? status === 'available'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : status === 'busy'
                    ? 'bg-amber-500 text-white shadow-md'
                    : 'bg-slate-600 text-white shadow-md'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {t(`status_${status}`)}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 cursor-pointer pt-2 border-t border-slate-100 dark:border-slate-800">
          <input
            type="checkbox"
            checked={homeVisitEnabled}
            disabled={saving}
            onChange={(e) => handleHomeVisitToggle(e.target.checked)}
            className="h-4 w-4 rounded text-medical-600"
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
            <Home size={16} />
            {t('dr_home_visit_toggle')}
          </div>
        </label>
      </section>

      {/* Appointments List */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <Calendar size={16} /> {t('dr_appointments')}
        </h3>

        {loading ? (
          <div className="py-12 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-medical-500 border-t-transparent mx-auto" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            No appointment requests yet.
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <div
                key={appt.id}
                className="glass-panel rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {appt.patient?.user_details?.name || 'Patient'}
                  </div>
                  <div className="text-slate-500 space-x-3">
                    <span>📅 {appt.appointment_date}</span>
                    <span>⏰ {appt.appointment_time}</span>
                    <span className="capitalize text-indigo-500">[{appt.appointment_type} visit]</span>
                  </div>
                  {appt.patient_notes && (
                    <p className="text-slate-400 italic mt-1">Notes: "{appt.patient_notes}"</p>
                  )}
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold mt-2 ${statusColors[appt.status] || statusColors.pending}`}>
                    {appt.status}
                  </span>
                </div>

                {appt.status === 'pending' && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleAppointmentAction(appt.id, 'accepted')}
                      className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle size={14} /> {t('btn_accept')}
                    </button>
                    <button
                      onClick={() => handleAppointmentAction(appt.id, 'rejected')}
                      className="flex items-center gap-1 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"
                    >
                      <XCircle size={14} /> {t('btn_reject')}
                    </button>
                  </div>
                )}

                {appt.status === 'accepted' && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleAppointmentAction(appt.id, 'completed')}
                      className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      <CheckCircle size={14} /> {t('btn_complete')}
                    </button>
                    <button
                      onClick={() => handleAppointmentAction(appt.id, 'cancelled')}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                    >
                      {t('btn_cancel')}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
