import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';
import { api } from '../services/api';
import { ShieldCheck, CalendarRange, Clock, Heart, Eye } from 'lucide-react';

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ doctors_count: 0, specialties_count: 0, cities_count: 0 });

  useEffect(() => {
    async function loadPublicStats() {
      try {
        const res = await api.common.getPublicStats();
        setStats(res);
      } catch (err) {
        console.error("Public stats error", err);
      }
    }
    loadPublicStats();
  }, []);

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center text-center py-12 md:py-20 max-w-4xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/20 px-3.5 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30">
          <ShieldCheck size={14} /> Registered and Verified Medical Providers
        </div>
        
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          {t('hero_title').split('.')[0]}. <br className="hidden sm:inline" />
          <span className="text-gradient-sky">{t('hero_title').split('.')[1]}</span>
        </h1>
        
        <p className="text-base sm:text-lg text-slate-500 max-w-2xl font-light dark:text-slate-400 leading-relaxed">
          {t('hero_subtitle')}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 pt-4 w-full justify-center px-4">
          <Link
            to="/login"
            className="rounded-2xl btn-medical px-8 py-3.5 text-sm font-bold text-center shadow-lg shadow-medical-500/25"
          >
            {t('btn_find_doctor')}
          </Link>
          <Link
            to="/emergency"
            className="rounded-2xl border border-red-200 bg-red-50/50 hover:bg-red-100/60 text-red-600 px-8 py-3.5 text-sm font-bold text-center transition-all dark:border-red-900/30 dark:bg-red-950/10 dark:text-red-400 dark:hover:bg-red-950/20"
          >
            {t('btn_emergency_now')}
          </Link>
        </div>
      </section>

      {/* Public Stats Widgets */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto px-4">
        <div className="glass-panel rounded-2xl p-6 text-center shadow-sm">
          <div className="text-3xl md:text-4xl font-extrabold text-medical-600 dark:text-medical-400">
            {stats.doctors_count || 12}+
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">
            {t('stat_doctors')}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-6 text-center shadow-sm">
          <div className="text-3xl md:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {stats.specialties_count || 10}+
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">
            {t('stat_specialties')}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-6 text-center shadow-sm">
          <div className="text-3xl md:text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {stats.cities_count || 5}+
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">
            {t('stat_cities')}
          </div>
        </div>
      </section>

      {/* Platform Features Explanation */}
      <section className="max-w-5xl mx-auto py-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-slate-800 dark:text-slate-200 mb-10">
          How Local DOC Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3 p-4">
            <div className="inline-flex p-3 rounded-xl bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400">
              <CalendarRange size={24} />
            </div>
            <h3 className="text-lg font-bold">1. Select Appointment Mode</h3>
            <p className="text-sm font-light text-slate-500 leading-relaxed dark:text-slate-400">
              Choose between clinic visits or requesting a home consultation from doctors supporting home appointments.
            </p>
          </div>
          <div className="space-y-3 p-4">
            <div className="inline-flex p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-lg font-bold">2. Verified Doctor Badges</h3>
            <p className="text-sm font-light text-slate-500 leading-relaxed dark:text-slate-400">
              Our administration manually verifies license documents before any provider becomes visible in patient directories.
            </p>
          </div>
          <div className="space-y-3 p-4">
            <div className="inline-flex p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400">
              <Clock size={24} />
            </div>
            <h3 className="text-lg font-bold">3. Live Availability Toggles</h3>
            <p className="text-sm font-light text-slate-500 leading-relaxed dark:text-slate-400">
              View live statuses (Available, Busy, Offline) to see if a doctor is ready to take consultations immediately.
            </p>
          </div>
        </div>
      </section>

      {/* Critical Medical Disclaimer Banner */}
      <section className="max-w-4xl mx-auto rounded-3xl bg-amber-50/70 border border-amber-200 p-6 sm:p-8 dark:bg-amber-950/10 dark:border-amber-900/30">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="flex items-center justify-center p-3 rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400">
            <Heart size={28} className="animate-pulse" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-extrabold text-amber-800 dark:text-amber-450 uppercase tracking-wider">
              Legal Disclaimer
            </h4>
            <p className="text-xs sm:text-sm font-medium text-amber-700/90 dark:text-amber-400 leading-relaxed">
              {t('no_diagnosis_disclaimer')}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
