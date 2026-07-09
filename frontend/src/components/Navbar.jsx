import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { Menu, X, Sun, Moon, Bell, LogOut, Shield, MapPin } from 'lucide-react';
import { api } from '../services/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { locale, changeLanguage, t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  
  const unreadCount = notifications.filter(n => !n.is_read).length;

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll notifications every 30 seconds for live push updates
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  async function fetchNotifications() {
    try {
      const list = await api.common.getNotifications();
      setNotifications(list);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleMarkAsRead(id) {
    try {
      await api.common.markNotificationRead(id);
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  }

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🩺</span>
            <span className="text-xl font-black tracking-tight text-gradient-sky">
              {t('app_name')}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium text-slate-600 hover:text-medical-600 dark:text-slate-300 dark:hover:text-medical-400">
              {t('nav_home')}
            </Link>
            
            <Link to="/emergency" className="flex items-center gap-1 text-sm font-bold text-red-600 hover:text-red-700 dark:text-red-500">
              {t('nav_emergency')}
            </Link>

            {user && (
              <Link to={`/dashboard/${user.role}`} className="text-sm font-medium text-slate-600 hover:text-medical-600 dark:text-slate-300 dark:hover:text-medical-400">
                {t('nav_dashboard')}
              </Link>
            )}

            {/* Language Selector */}
            <div className="flex items-center gap-1.5 border-l border-slate-200 pl-4 dark:border-slate-800">
              <select
                value={locale}
                onChange={(e) => changeLanguage(e.target.value)}
                className="rounded-md border border-slate-200 bg-transparent px-2 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు</option>
                <option value="ta">தமிழ்</option>
              </select>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="rounded-full p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              title={t('theme_toggle')}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications Dropdown */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                  className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Flyout Panel */}
                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-100 bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-800">
                    <div className="border-b border-slate-100 pb-2 px-3 pt-1 text-xs font-bold text-slate-700 dark:border-slate-750 dark:text-slate-300">
                      Notifications
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-400">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-2.5 my-1 rounded-lg border text-xs transition-all ${
                              notif.is_read 
                                ? 'bg-white border-slate-50 dark:bg-slate-800 dark:border-slate-750' 
                                : 'bg-medical-50/50 border-medical-100 dark:bg-medical-950/20 dark:border-medical-900/40'
                            }`}
                          >
                            <div className="font-semibold text-slate-800 dark:text-slate-200">
                              {notif.title}
                            </div>
                            <div className="text-slate-600 mt-0.5 dark:text-slate-450">
                              {notif.message}
                            </div>
                            {!notif.is_read && (
                              <button
                                onClick={() => handleMarkAsRead(notif.id)}
                                className="mt-1.5 font-bold text-medical-600 hover:text-medical-700"
                              >
                                Mark as Read
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Session Profile Link or Login */}
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-500 capitalize dark:text-slate-400">
                  {user.name} ({user.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 rounded-xl bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-850 dark:text-slate-350 dark:hover:bg-slate-800"
                >
                  <LogOut size={13} />
                  {t('nav_logout')}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-750 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {t('nav_login')}
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-medical-600 px-4 py-2 text-sm font-semibold text-white hover:bg-medical-700 shadow-md"
                >
                  {t('nav_register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="rounded-full p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-850"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 md:hidden">
          <div className="flex flex-col gap-4">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-semibold text-slate-700 dark:text-slate-200"
            >
              {t('nav_home')}
            </Link>
            <Link
              to="/emergency"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-black text-red-600 dark:text-red-500"
            >
              {t('nav_emergency')}
            </Link>
            {user && (
              <Link
                to={`/dashboard/${user.role}`}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold text-slate-700 dark:text-slate-200"
              >
                {t('nav_dashboard')}
              </Link>
            )}

            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <label className="text-xs font-semibold text-slate-400 dark:text-slate-500 block mb-1">
                {t('lang_select')}
              </label>
              <select
                value={locale}
                onChange={(e) => {
                  changeLanguage(e.target.value);
                  setMobileMenuOpen(false);
                }}
                className="w-full rounded-md border border-slate-200 bg-transparent px-2.5 py-1.5 text-sm font-semibold text-slate-700 dark:border-slate-750 dark:text-slate-350"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు</option>
                <option value="ta">தமிழ்</option>
              </select>
            </div>

            {user ? (
              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="text-sm font-bold text-slate-700 dark:text-slate-300 capitalize mb-3">
                  {user.name} ({user.role})
                </div>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400"
                >
                  <LogOut size={16} />
                  {t('nav_logout')}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-750 hover:bg-slate-50 dark:border-slate-750 dark:text-slate-350 dark:hover:bg-slate-805"
                >
                  {t('nav_login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-medical-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-medical-700 shadow-md"
                >
                  {t('nav_register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
