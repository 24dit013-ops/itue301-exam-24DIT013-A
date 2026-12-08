import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
export default function MyAppointmentsPage() {
  const { token, logout } = useAuth(), navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true), [error, setError] = useState('');
  const [status, setStatus] = useState('All'), [type, setType] = useState('All');
  const expired = err => { if (err.status !== 401) return false; logout(); navigate('/'); return true; };

  useEffect(() => {
    api('/appointments/my', { token })
      .then(d => setAppointments(d.appointments))
      .catch(err => { if (!expired(err)) setError('Unable to load your appointments. Please try again.'); })
      .finally(() => setLoading(false));
  }, [token]);

  async function cancel(no) {
    const { _id } = appointments.find(a => a.appointmentNo === no);
    try {
      const { appointment } = await api(`/appointments/${_id}/cancel`, { token, method: 'PATCH' });
      setAppointments(list => list.map(a => a._id === _id ? appointment : a));
    } catch (err) { if (!expired(err)) alert(err.message); }
  }
  const shown = appointments.filter(a =>
    (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type));
  if (loading) return <p>Loading your appointments…</p>;
  if (error) return <p role="alert">{error}</p>;
  return (<>
    <h1>My appointments</h1>
    <select value={status} onChange={e => setStatus(e.target.value)}>
      {['All','booked','checked-in','in-consultation','completed','cancelled'].map(s => <option key={s}>{s}</option>)}
    </select>
    <select value={type} onChange={e => setType(e.target.value)}>
      {['All','in-person','video'].map(s => <option key={s}>{s}</option>)}
    </select>
    {!shown.length && <p>No appointments match.</p>}
    {shown.map(a => <AppointmentCard key={a._id} {...a} doctorName={a.doctorId?.name} onCancel={cancel} />)}
  </>);
}
