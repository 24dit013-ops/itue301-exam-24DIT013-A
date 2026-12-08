import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function NavBar() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav>
      <strong>MediSlot</strong>
      <Link to="/">Login</Link>
      <Link to="/book">Book</Link>
      <Link to="/my-appointments">My appointments</Link>
      <Link to="/doctor">Doctor panel</Link>
      {token && <button onClick={() => { logout(); navigate('/'); }}>Log out</button>}
    </nav>
  );
}
