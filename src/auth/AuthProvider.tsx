import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getMe, type User } from 'api';
import { AUTH_EVENT, getStoredUser, getToken, saveUser } from './session';

const AuthContext = createContext<{ user: User | null }>({ user: null });
export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(getStoredUser);

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    window.addEventListener(AUTH_EVENT, sync);
    window.addEventListener('storage', sync);
    // Refresca el perfil guardado; si el token venció, el cliente cierra la sesión.
    if (getToken()) getMe().then(saveUser, () => {});
    return () => {
      window.removeEventListener(AUTH_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
}
