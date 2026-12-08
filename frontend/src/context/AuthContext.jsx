import { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('medislot_user') || 'null'));
  const [token, setToken] = useState(() => localStorage.getItem('medislot_token'));
  const role = user?.role || null;

  const login = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem('medislot_user', JSON.stringify(nextUser));
    localStorage.setItem('medislot_token', nextToken);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('medislot_user');
    localStorage.removeItem('medislot_token');
  }, []);

  return <AuthContext.Provider value={{ user, token, role, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
