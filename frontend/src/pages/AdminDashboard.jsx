import React, { useState, useEffect } from 'react';
import { useTranslation } from '../context/LanguageContext';
import { api } from '../services/api';
import { Users, Stethoscope, AlertTriangle, BarChart3, CheckCircle, XCircle, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const { t } = useTranslation();

  const [analytics, setAnalytics] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [doctorFilter, setDoctorFilter] = useState('pending');

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [analyticsData, doctorsData, complaintsData, usersData] = await Promise.all([
        api.admin.getAnalytics(),
        api.admin.getDoctorsList('pending'),
        api.admin.getComplaints('pending'),
        api.admin.getUsersList()
      ]);
      setAnalytics(analyticsData);
      setDoctors(doctorsData);
      setComplaints(complaintsData);
      setUsers(usersData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function loadDoctors(status) {
    setDoctorFilter(status);
    try {
      const list = await api.admin.getDoctorsList(status);
      setDoctors(list);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleVerifyDoctor(doctorId, status) {
    try {
      await api.admin.verifyDoctor(doctorId, status);
      loadDoctors(doctorFilter);
      const analyticsData = await api.admin.getAnalytics();
      setAnalytics(analyticsData);
    } catch (e) {
      alert(e.message || 'Verification failed');
    }
  }

  async function handleResolveComplaint(complaintId) {
    try {
      await api.admin.resolveComplaint(complaintId);
      const list = await api.admin.getComplaints('pending');
      setComplaints(list);
      const analyticsData = await api.admin.getAnalytics();
      setAnalytics(analyticsData);
    } catch (e) {
      alert(e.message || 'Failed to resolve complaint');
    }
  }

  async function handleDeleteUser(userId) {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.admin.deleteUser(userId);
      setUsers(users.filter(u => u.id !== userId));
      const analyticsData = await api.admin.getAnalytics();
      setAnalytics(analyticsData);
    } catch (e) {
      alert(e.message || 'Failed to delete user');
    }
  }

  const tabs = [
    { id: 'analytics', label: t('admin_analytics'), icon: BarChart3 },
    { id: 'doctors', label: t('admin_doctors'), icon: Stethoscope },
    { id: 'complaints', label: t('admin_complaints'), icon: AlertTriangle },
    { id: 'users', label: 'User Management', icon: Users }
  ];

  return (
    <div className="space-y-8">
      <section className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-black">{t('admin_dash_title')}</h1>
        <p className="text-xs text-slate-400 mt-0.5">Platform oversight, verification, and complaint resolution</p>
      </section>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === id
                ? 'bg-medical-600 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-medical-500 border-t-transparent mx-auto" />
        </div>
      ) : (
        <>
          {/* Analytics Tab */}
          {activeTab === 'analytics' && analytics && (
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="glass-panel rounded-2xl p-5 text-center">
                <div className="text-3xl font-extrabold text-medical-600">{analytics.total_patients}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">{t('label_total_patients')}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 text-center">
                <div className="text-3xl font-extrabold text-emerald-600">{analytics.total_doctors}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">{t('label_total_doctors')}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 text-center">
                <div className="text-3xl font-extrabold text-amber-600">{analytics.pending_doctors}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">{t('label_pending_verifs')}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 text-center">
                <div className="text-3xl font-extrabold text-red-600">{analytics.open_complaints}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">{t('label_open_complaints')}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 text-center col-span-2">
                <div className="text-2xl font-extrabold text-indigo-600">{analytics.total_appointments}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">Total Appointments</div>
              </div>
              <div className="glass-panel rounded-2xl p-5 text-center col-span-2">
                <div className="text-2xl font-extrabold text-blue-600">{analytics.completed_appointments}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 mt-1">Completed Appointments</div>
              </div>
            </section>
          )}

          {/* Doctor Verification Tab */}
          {activeTab === 'doctors' && (
            <section className="space-y-4">
              <div className="flex gap-2">
                {['pending', 'approved', 'rejected', ''].map((status) => (
                  <button
                    key={status || 'all'}
                    onClick={() => loadDoctors(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize ${
                      doctorFilter === status
                        ? 'bg-medical-600 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {status || 'All'}
                  </button>
                ))}
              </div>

              {doctors.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
                  No doctors in this category.
                </div>
              ) : (
                <div className="space-y-3">
                  {doctors.map((doc) => (
                    <div
                      key={doc.id}
                      className="glass-panel rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between gap-4"
                    >
                      <div className="text-xs space-y-1">
                        <div className="font-bold text-slate-800 dark:text-slate-200">
                          {doc.user_details?.name}
                        </div>
                        <div className="text-slate-500">{doc.specialty} • {doc.qualifications}</div>
                        <div className="text-slate-400">License: {doc.license_number} • {doc.city}</div>
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                          doc.verification_status === 'approved' ? 'bg-emerald-50 text-emerald-600' :
                          doc.verification_status === 'rejected' ? 'bg-red-50 text-red-600' :
                          'bg-amber-50 text-amber-600'
                        }`}>
                          {doc.verification_status}
                        </span>
                      </div>

                      {doc.verification_status === 'pending' && (
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => handleVerifyDoctor(doc.id, 'approved')}
                            className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle size={14} /> {t('btn_approve')}
                          </button>
                          <button
                            onClick={() => handleVerifyDoctor(doc.id, 'rejected')}
                            className="flex items-center gap-1 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"
                          >
                            <XCircle size={14} /> {t('btn_reject_profile')}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Complaints Tab */}
          {activeTab === 'complaints' && (
            <section className="space-y-3">
              {complaints.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
                  No open complaints.
                </div>
              ) : (
                complaints.map((comp) => (
                  <div
                    key={comp.id}
                    className="glass-panel rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between gap-4"
                  >
                    <div className="text-xs space-y-1">
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        Against: {comp.doctor_details?.user_details?.name || 'Doctor'}
                      </div>
                      <div className="text-slate-500">Filed by: {comp.user_details?.name}</div>
                      <p className="text-slate-400 mt-1 italic">"{comp.description}"</p>
                      <span className="text-[10px] text-slate-400">{comp.created_at}</span>
                    </div>
                    <button
                      onClick={() => handleResolveComplaint(comp.id)}
                      className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 h-fit"
                    >
                      {t('btn_resolve')}
                    </button>
                  </div>
                ))
              )}
            </section>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <section className="space-y-3">
              {users.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
                  No users found.
                </div>
              ) : (
                users.map((u) => (
                  <div
                    key={u.id}
                    className="glass-panel rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex justify-between items-center gap-4"
                  >
                    <div className="text-xs">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{u.name}</div>
                      <div className="text-slate-500">{u.email} • {u.phone}</div>
                      <span className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold capitalize bg-slate-100 text-slate-600 mt-1">
                        {u.role}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="flex items-center gap-1 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                ))
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
