import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  return (
    <nav>
      <Link to="/">MediSlot</Link>
      {token && <>
        {role !== 'doctor' && <><Link to="/book">Book Appointment</Link><Link to="/my-appointments">My Appointments</Link></>}
        {role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
        <button onClick={logout}>Logout</button>
      </>}
    </nav>
  );
}
