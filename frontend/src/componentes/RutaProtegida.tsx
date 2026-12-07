
import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { api } from '../servicios/cliente';
import { actualizarUsuario, cerrarSesion, obtenerToken } from '../servicios/sesion';
import Cargando from './Cargando';
import type { Rol, UsuarioSesion as Usuario } from '../tipos';

interface Props {
  rol?: Rol;
}

export default function RutaProtegida({ rol }: Props) {
  const location = useLocation();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    let activo = true;

    const verificarSesion = async () => {
      // Sin token no hay sesión que verificar: se va directo al login (sin pedir /auth/me y recibir un 401)
      if (!obtenerToken()) {
        setUsuario(null);
        setVerificando(false);
        return;
      }
      try {
        const respuesta = await api.get<Usuario>('/auth/me');

        if (activo) {
          setUsuario(respuesta.data);
          actualizarUsuario(respuesta.data); // rol y nombre actuales según la API
        }
      } catch {
        if (activo) {
          cerrarSesion();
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
    return <Cargando texto="Verificando sesión…" />;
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
