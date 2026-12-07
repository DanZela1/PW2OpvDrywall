import { isAxiosError } from 'axios';

// Convierte cualquier error de una petición en un texto para mostrar a la persona.
// La API responde los errores como { error, errores?: [{ mensaje }] }: se muestran los detalles si vienen.
export function mensajeError(e: unknown, respaldo = 'Ocurrió un error inesperado. Inténtalo de nuevo.'): string {
  if (isAxiosError(e)) {
    if (!e.response) return 'No se pudo conectar con el servidor. Revisa tu conexión o inténtalo más tarde.';
    if (e.response.status === 401) return 'Tu sesión no es válida o expiró. Inicia sesión de nuevo.';
    const d = e.response.data as { error?: string; errores?: { mensaje: string }[] } | undefined;
    const detalles = d?.errores?.map((x) => x.mensaje).join(' · ');
    return detalles || d?.error || respaldo;
  }
  return respaldo;
}
