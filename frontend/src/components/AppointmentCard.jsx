const badgeColors = {
  booked: 'blue', 'checked-in': 'teal', 'in-consultation': 'orange',
  completed: 'green', cancelled: 'grey'
};

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel
}) {
  const formattedDate = new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC'
  });
  return (
    <article className="appointment-card">
      <h3>{appointmentNo}</h3>
      <p><strong>Doctor:</strong> {doctorName}</p>
      <p><strong>Date:</strong> {formattedDate}</p>
      <p><strong>Time:</strong> {timeSlot}</p>
      <p><strong>Visit:</strong> {visitType}</p>
      {visitType === 'video' && <span className="video-tag">VIDEO</span>}
      <p><strong>Fee:</strong> ₹{fee}</p>
      <span className={`badge ${badgeColors[status]}`}>{status}</span>
      {status === 'booked' && <button onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </article>
  );
}
