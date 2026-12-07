import type { UsuarioSesion } from '../tipos';

// Único lugar de la app que lee o escribe la sesión guardada en el navegador.
// - "Mantener la sesión iniciada" marcado → localStorage: la sesión sigue aunque se cierre el navegador.
// - Sin marcar → sessionStorage: la sesión dura mientras la pestaña esté abierta.
// En ambos casos el token vence cuando lo indica la API (JWT_EXPIRES_IN); al vencer, la API responde 401
// y la sesión se borra sola (ver el interceptor de servicios/cliente.ts).

const CLAVE_TOKEN = 'token';
const CLAVE_USUARIO = 'usuario';
const EVENTO = 'opv:sesion'; // avisa a los componentes (hook usarSesion) que la sesión cambió

/** Almacén donde está guardada la sesión actual, o null si no hay sesión */
function almacenActual(): Storage | null {
  if (localStorage.getItem(CLAVE_TOKEN)) return localStorage;
  if (sessionStorage.getItem(CLAVE_TOKEN)) return sessionStorage;
  return null;
}

const avisar = () => window.dispatchEvent(new Event(EVENTO));

export function obtenerToken(): string | null {
  return almacenActual()?.getItem(CLAVE_TOKEN) ?? null;
}

export function obtenerUsuario(): UsuarioSesion | null {
  const datos = almacenActual()?.getItem(CLAVE_USUARIO);
  if (!datos) return null;
  try {
    return JSON.parse(datos) as UsuarioSesion;
  } catch {
    return null;
  }
}

/** Guarda la sesión después de iniciar sesión */
export function guardarSesion(token: string, usuario: UsuarioSesion, recordar: boolean): void {
  cerrarSesion(false);
  const almacen = recordar ? localStorage : sessionStorage;
  almacen.setItem(CLAVE_TOKEN, token);
  almacen.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
  avisar();
}

/** Actualiza los datos del usuario guardados (ej. con la respuesta de /auth/me) sin tocar el token */
export function actualizarUsuario(usuario: UsuarioSesion): void {
  const almacen = almacenActual();
  if (!almacen) return;
  almacen.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
  avisar();
}

/** Borra la sesión de los dos almacenes */
export function cerrarSesion(notificar = true): void {
  for (const almacen of [localStorage, sessionStorage]) {
    almacen.removeItem(CLAVE_TOKEN);
    almacen.removeItem(CLAVE_USUARIO);
  }
  if (notificar) avisar();
}

/** Ejecuta `alCambiar` cada vez que la sesión cambia (en esta pestaña o en otra). Devuelve la función para dejar de escuchar. */
export function escucharSesion(alCambiar: () => void): () => void {
  window.addEventListener(EVENTO, alCambiar);
  window.addEventListener('storage', alCambiar);
  return () => {
    window.removeEventListener(EVENTO, alCambiar);
    window.removeEventListener('storage', alCambiar);
  };
}
