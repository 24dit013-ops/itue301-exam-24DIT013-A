import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
export default function LoginPage() {
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [error, setError] = useState(''), [loading, setLoading] = useState(false);
  const { login } = useAuth(), navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const { user, token } = await api('/auth/login', { method: 'POST', body: { email, password } });
      login(user, token);
      navigate(user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }
  return (
    <form onSubmit={submit}>
      <h1>Log in</h1>
      <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
      <button disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
