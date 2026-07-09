import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Contexts
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';

// Components
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import DoctorProfile from './pages/DoctorProfile';
import EmergencyContacts from './pages/EmergencyContacts';

export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <Layout>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/emergency" element={<EmergencyContacts />} />

                {/* Patient Private Routes */}
                <Route 
                  path="/dashboard/patient" 
                  element={
                    <PrivateRoute allowedRoles={['patient']}>
                      <PatientDashboard />
                    </PrivateRoute>
                  } 
                />
                <Route 
                  path="/doctor/:id" 
                  element={
                    <PrivateRoute allowedRoles={['patient']}>
                      <DoctorProfile />
                    </PrivateRoute>
                  } 
                />

                {/* Doctor Private Routes */}
                <Route 
                  path="/dashboard/doctor" 
                  element={
                    <PrivateRoute allowedRoles={['doctor']}>
                      <DoctorDashboard />
                    </PrivateRoute>
                  } 
                />

                {/* Admin Private Routes */}
                <Route 
                  path="/dashboard/admin" 
                  element={
                    <PrivateRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </PrivateRoute>
                  } 
                />

                {/* Fallback Catch-All */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </Router>
  );
}
