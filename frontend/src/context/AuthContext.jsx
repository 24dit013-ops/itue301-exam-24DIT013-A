import { createContext, useContext, useState } from 'react';
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);
const empty = { user: null, token: null, role: null };

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => JSON.parse(localStorage.getItem('auth')) || empty);
  const login = (user, token) => {
    const next = { user, token, role: user.role };
    localStorage.setItem('auth', JSON.stringify(next));
    setAuth(next);
  };
  const logout = () => { localStorage.removeItem('auth'); setAuth(empty); };
  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}
