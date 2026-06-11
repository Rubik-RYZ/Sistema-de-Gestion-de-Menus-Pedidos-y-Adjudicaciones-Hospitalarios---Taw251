import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { checkAuthApi, logoutApi } from '../api/auth';

export interface UsuarioActual {
  id: number;
  nombre: string;
  email: string;
  rol: 'NUTRICIONISTA' | 'ADMIN';
}

interface AuthContextValue {
  usuario: UsuarioActual | null;
  token: string | null;
  isLoading: boolean;
  setAuth: (token: string, usuario: UsuarioActual) => void;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioActual | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    if (!storedToken) {
      setIsLoading(false);
      return;
    }
    checkAuthApi()
      .then((data) => {
        setToken(data.token);
        setUsuario(data.usuario);
      })
      .catch(() => {
        localStorage.removeItem('auth_token');
      })
      .finally(() => setIsLoading(false));
  }, []);

  const setAuth = (newToken: string, newUsuario: UsuarioActual) => {
    localStorage.setItem('auth_token', newToken);
    setToken(newToken);
    setUsuario(newUsuario);
  };

  const cerrarSesion = async () => {
    try {
      await logoutApi();
    } catch {
      // silencioso
    } finally {
      localStorage.removeItem('auth_token');
      setToken(null);
      setUsuario(null);
    }
  };

  return (
    <AuthContext.Provider value={{ usuario, token, isLoading, setAuth, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext debe usarse dentro de AuthProvider');
  return ctx;
}
