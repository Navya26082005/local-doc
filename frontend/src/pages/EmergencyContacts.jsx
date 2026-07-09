import React, { useState, useEffect } from 'react';
import { useTranslation } from '../context/LanguageContext';
import { api } from '../services/api';
import { Phone, MessageCircle, MapPin, AlertTriangle, Heart } from 'lucide-react';

export default function EmergencyContacts() {
  const { t } = useTranslation();

  const [helplines, setHelplines] = useState({});
  const [nearestDoctors, setNearestDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [useGPS, setUseGPS] = useState(false);
  const [coords, setCoords] = useState(null);

  useEffect(() => {
    loadEmergencyData();
  }, []);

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
            loadEmergencyData(currentCoords.lat, currentCoords.lng);
          },
          () => {
            alert('Please enable location services in your browser.');
            setUseGPS(false);
          }
        );
      }
    } else {
      setCoords(null);
      loadEmergencyData();
    }
  }, [useGPS]);

  async function loadEmergencyData(lat = null, lng = null) {
    setLoading(true);
    try {
      const data = await api.common.getEmergencyContacts(lat, lng);
      setHelplines(data.helplines || {});
      setNearestDoctors(data.nearest_doctors || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const helplineEntries = [
    { key: 'ambulance', label: 'Ambulance', icon: Heart, color: 'text-red-600 bg-red-50 dark:bg-red-950/20' },
    { key: 'medical_helpline', label: 'Medical Helpline', icon: Phone, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' },
    { key: 'police', label: 'Police', icon: AlertTriangle, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/20' },
    { key: 'emergency_services', label: 'Emergency Services', icon: Phone, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' }
  ];

  return (
    <div className="space-y-10 max-w-3xl mx-auto">
      <section className="text-center space-y-3">
        <div className="inline-flex p-3 rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400">
          <AlertTriangle size={28} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-red-700 dark:text-red-400">
          {t('emergency_helplines')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          {t('emergency_desc')}
        </p>
      </section>

      {/* Helpline Numbers */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {helplineEntries.map(({ key, label, icon: Icon, color }) => (
          <div
            key={key}
            className="glass-panel rounded-2xl p-5 border border-slate-100 dark:border-slate-800 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${color}`}>
                <Icon size={20} />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">
                  {helplines[key] || '—'}
                </div>
              </div>
            </div>
            {helplines[key] && (
              <a
                href={`tel:${helplines[key]}`}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 shadow-md"
              >
                {t('btn_call_now')}
              </a>
            )}
          </div>
        ))}
      </section>

      {/* Nearest Available Doctors */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
            {t('nearest_available_docs')}
          </h3>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-350 cursor-pointer">
            <input
              type="checkbox"
              checked={useGPS}
              onChange={(e) => setUseGPS(e.target.checked)}
              className="h-4 w-4 rounded text-medical-600"
            />
            <MapPin size={14} /> Use my location
          </label>
        </div>

        {loading ? (
          <div className="py-8 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-medical-500 border-t-transparent mx-auto" />
          </div>
        ) : nearestDoctors.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            {useGPS
              ? 'No available home-visit doctors found nearby.'
              : 'Enable location to find nearest available doctors for home visits.'}
          </div>
        ) : (
          <div className="space-y-3">
            {nearestDoctors.map((doc) => (
              <div
                key={doc.id}
                className="glass-panel rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {doc.user_details?.name}
                  </div>
                  <div className="text-slate-500">{doc.specialty}</div>
                  {doc.distance_km !== undefined && (
                    <div className="text-indigo-500 font-semibold">{doc.distance_km} km away</div>
                  )}
                  <span className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-600">
                    Available • Home Visits
                  </span>
                </div>
                <div className="flex gap-2 shrink-0">
                  <a
                    href={`tel:${doc.user_details?.phone}`}
                    className="flex items-center gap-1 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
                  >
                    <Phone size={14} /> Call
                  </a>
                  <a
                    href={`https://wa.me/${(doc.user_details?.phone || '').replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle size={14} /> {t('btn_whatsapp')}
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Disclaimer */}
      <section className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5 text-center dark:bg-amber-950/10 dark:border-amber-900/30">
        <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
          {t('no_diagnosis_disclaimer')}
        </p>
      </section>
    </div>
  );
}
