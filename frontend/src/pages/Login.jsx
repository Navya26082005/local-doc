import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import { LogIn, Mail, Lock, ShieldAlert } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email, password);
      // Route based on role
      navigate(`/dashboard/${user.role}`);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto py-12 px-4">
      <div className="glass-panel rounded-3xl p-8 shadow-xl border border-slate-100 dark:border-slate-800 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3.5 rounded-2xl bg-medical-50 dark:bg-medical-950/20 text-medical-600 dark:text-medical-400">
            <LogIn size={26} />
          </div>
          <h2 className="text-2xl font-black tracking-tight">{t('nav_login')}</h2>
          <p className="text-xs font-light text-slate-400 dark:text-slate-500">
            Enter your credentials to access your dashboard
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 text-red-600 text-xs font-semibold dark:bg-red-950/20 dark:text-red-400 border border-red-100/50 dark:border-red-900/20">
            <ShieldAlert size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-slate-450">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@localdoc.com"
                className="w-full rounded-2xl border border-slate-200 bg-transparent py-2.5 pl-10 pr-4 text-sm outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-slate-450">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Lock size={16} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-slate-200 bg-transparent py-2.5 pl-10 pr-4 text-sm outline-none focus:border-medical-500 dark:border-slate-750 dark:text-slate-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl btn-medical py-3 font-bold text-sm shadow-md disabled:opacity-50"
          >
            {submitting ? 'Authenticating...' : t('nav_login')}
          </button>
        </form>

        <div className="border-t border-slate-100 pt-4 text-center text-xs dark:border-slate-800">
          <span className="text-slate-400">Don't have an account? </span>
          <Link to="/register" className="font-bold text-medical-600 hover:underline dark:text-medical-400">
            {t('nav_register')}
          </Link>
        </div>
      </div>
    </div>
  );
}
