import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
const SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];
export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]), [loading, setLoading] = useState(true);
  const [doctorId, setDoctorId] = useState(''), [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]), [visitType, setVisitType] = useState('in-person');
  const [message, setMessage] = useState('');
  useEffect(() => {
    api('/doctors').then(d => setDoctors(d.doctors))
      .catch(() => setMessage('Unable to load doctors.')).finally(() => setLoading(false));
  }, []);
  const doctor = doctors.find(d => d._id === doctorId);
  const fee = doctor ? Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1)) : null;
  async function submit(e) {
    e.preventDefault(); setMessage('');
    try {
      const { appointment } = await api('/appointments',
        { token, method: 'POST', body: { doctorId, date, timeSlot, visitType } });
      setMessage(`Booked. Appointment no: ${appointment.appointmentNo}`);
    } catch (err) { setMessage(err.message); }
  }
  if (loading) return <p>Loading doctors…</p>;
  return (
    <form onSubmit={submit}>
      <h1>Book an appointment</h1>
      <select value={doctorId} onChange={e => setDoctorId(e.target.value)} required>
        <option value="">Choose a doctor</option>
        {doctors.map(d => <option key={d._id} value={d._id} disabled={!d.isAvailable}>
          {d.name}, {d.specialization}{!d.isAvailable && ' (unavailable)'}</option>)}
      </select>
      <input type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={e => setDate(e.target.value)} required />
      <select value={timeSlot} onChange={e => setTimeSlot(e.target.value)}>{SLOTS.map(s => <option key={s}>{s}</option>)}</select>
      <select value={visitType} onChange={e => setVisitType(e.target.value)}><option>in-person</option><option>video</option></select>
      <p>Payable fee: ₹{fee ?? '___'}</p>
      <button>Book appointment</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
