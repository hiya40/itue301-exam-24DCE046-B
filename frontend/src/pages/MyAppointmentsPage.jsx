import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.status === 401) { logout(); navigate('/'); return; }
        if (!response.ok) throw new Error();
        const data = await response.json();
        setAppointments(data.data);
      } catch { setError(true); }
      finally { setLoading(false); }
    };
    load();
  }, [token, logout, navigate]);

  const cancel = async (appointmentNo) => {
    const appointment = appointments.find(a => a.appointmentNo === appointmentNo);
    const response = await fetch(`${import.meta.env.VITE_API_URL}/appointments/${appointment._id}/cancel`, {
      method: 'PATCH', headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    if (response.ok) setAppointments(items => items.map(a => a._id === appointment._id ? data.data : a));
  };

  const filtered = appointments.filter(a =>
    (statusFilter === 'All' || a.status === statusFilter) &&
    (typeFilter === 'All' || a.visitType === typeFilter));

  return (
    <main><h1>My Appointments</h1>
      <label>Status<select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
        {['All','booked','checked-in','in-consultation','completed','cancelled'].map(v => <option key={v}>{v}</option>)}
      </select></label>
      <label>Visit type<select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
        {['All','in-person','video'].map(v => <option key={v}>{v}</option>)}
      </select></label>
      {loading && <p>Loading appointments...</p>}
      {error && <p>Unable to load your appointments. Please try again.</p>}
      {!loading && !error && <div>{filtered.map(a => <AppointmentCard key={a._id}
        appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name}
        date={a.date} timeSlot={a.timeSlot} visitType={a.visitType}
        status={a.status} fee={a.fee} onCancel={cancel} />)}</div>}
    </main>
  );
}
