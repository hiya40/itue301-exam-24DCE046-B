import React, { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './styles.css';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
const DoctorPanel = React.lazy(() => import('./pages/DoctorPanel'));

createRoot(document.getElementById('root')).render(
  <React.StrictMode><AuthProvider><BrowserRouter><NavBar />
    <Suspense fallback={<p>Loading doctor tools…</p>}><Routes>
      <Route path="/" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}><Route path="/book" element={<BookAppointmentPage />} /><Route path="/my-appointments" element={<MyAppointmentsPage />} /></Route>
      <Route element={<ProtectedRoute role="doctor" />}><Route path="/doctor" element={<DoctorPanel />} /></Route>
    </Routes></Suspense>
  </BrowserRouter></AuthProvider></React.StrictMode>
);
