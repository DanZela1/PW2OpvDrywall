import { useEffect, useState } from 'react';
import { escucharSesion, obtenerUsuario } from '../servicios/sesion';
import type { UsuarioSesion } from '../tipos';

// Devuelve el usuario que inició sesión (o null) y se actualiza solo al iniciar o cerrar sesión
export function usarSesion(): UsuarioSesion | null {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(obtenerUsuario);

  useEffect(() => escucharSesion(() => setUsuario(obtenerUsuario())), []);

  return usuario;
}
