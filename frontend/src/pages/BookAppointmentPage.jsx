import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const slots = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/doctors`)
      .then(r => r.json()).then(d => setDoctors(d.data || []));
  }, []);

  const selectedDoctor = doctors.find(d => d._id === doctorId);
  const payableFee = selectedDoctor
    ? (visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee)
    : 0;

  const submit = async (event) => {
    event.preventDefault();
    setMessage(''); setError('');
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessage(`Appointment booked: ${data.data.appointmentNo}`);
    } catch (err) { setError(err.message); }
  };

  return (
    <main><h1>Book Appointment</h1>
      <form onSubmit={submit}>
        <label>Doctor<select value={doctorId} onChange={e => setDoctorId(e.target.value)} required>
          <option value="">Select doctor</option>{doctors.filter(d => d.isAvailable).map(d =>
            <option key={d._id} value={d._id}>{d.name} - ₹{d.consultationFee}</option>)}
        </select></label>
        <label>Date<input type="date" value={date} onChange={e => setDate(e.target.value)} required /></label>
        <label>Time slot<select value={timeSlot} onChange={e => setTimeSlot(e.target.value)} required>
          <option value="">Select slot</option>{slots.map(slot => <option key={slot}>{slot}</option>)}
        </select></label>
        <label>Visit type<select value={visitType} onChange={e => setVisitType(e.target.value)}>
          <option value="in-person">In-person</option><option value="video">Video</option>
        </select></label>
        <strong>Payable fee: ₹{payableFee}</strong>
        <button type="submit">Book</button>
      </form>
      {message && <p role="status">{message}</p>} {error && <p role="alert">{error}</p>}
    </main>
  );
}
