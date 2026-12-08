const COLORS = { booked: '#1d4ed8', 'checked-in': '#0f766e', 'in-consultation': '#c2410c',
  completed: '#15803d', cancelled: '#6b7280' };
export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <article>
      <h3>{doctorName} {visitType === 'video' && <span className="tag">VIDEO</span>}</h3>
      <p>Appointment no: {appointmentNo}</p>
      <p>{new Date(date).toLocaleDateString('en-GB', { timeZone: 'UTC' })} at {timeSlot}</p>
      <p>Visit: {visitType}, fee: ₹{fee}</p>
      <span className="pill" style={{ background: COLORS[status] }}>{status}</span>
      {status === 'booked' && <button onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </article>
  );
}
