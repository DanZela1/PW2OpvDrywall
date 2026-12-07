
import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { api } from '../api/cliente';

interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: 'admin' | 'cliente';
}

interface Props {
  rol?: 'admin' | 'cliente';
}

export default function RutaProtegida({ rol }: Props) {
  const location = useLocation();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    let activo = true;

    const verificarSesion = async () => {
      // Sin token no hay sesión que verificar: se va directo al login (sin pedir /auth/me y recibir un 401)
      if (!sessionStorage.getItem('token')) {
        setUsuario(null);
        setVerificando(false);
        return;
      }
      try {
        const respuesta = await api.get<Usuario>('/auth/me');

        if (activo) {
          setUsuario(respuesta.data);
        }
      } catch {
        if (activo) {
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('usuario');
          setUsuario(null);
        }
      } finally {
        if (activo) {
          setVerificando(false);
        }
      }
    };

    verificarSesion();

    return () => {
      activo = false;
    };
  }, []);

  if (verificando) {
    return <p style={{ padding: 40, textAlign: 'center' }}>Verificando sesión…</p>;
  }

  if (!usuario) {
    // Se recuerda la pantalla pedida para volver a ella después de iniciar sesión
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }

  if (rol && usuario.rol !== rol) {
    return <Navigate to={usuario.rol === 'admin' ? '/admin' : '/cuenta'} replace />;
  }

  return <Outlet />;
}
