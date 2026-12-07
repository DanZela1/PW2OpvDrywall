// Usuario que inició sesión (lo devuelven /auth/login y /auth/me)
export type Rol = 'admin' | 'cliente';
export interface UsuarioSesion {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
}

// Forma de todos los listados de la API: { total, pagina, limite, datos }
export interface RespuestaLista<T> {
  total: number;
  pagina: number;
  limite: number;
  datos: T[];
}

// Estados de la cotización y a cuáles se puede pasar (tabla 9.5 de la documentación; la API valida lo mismo)
export type EstadoCotizacion = 'pendiente' | 'en_revision' | 'enviada' | 'aceptada' | 'rechazada';
export const ESTADOS_COTIZACION: EstadoCotizacion[] = ['pendiente', 'en_revision', 'enviada', 'aceptada', 'rechazada'];
export const TRANSICIONES: Record<EstadoCotizacion, EstadoCotizacion[]> = {
  pendiente: ['en_revision', 'enviada', 'rechazada'],
  en_revision: ['enviada', 'rechazada'],
  enviada: ['aceptada', 'rechazada'],
  aceptada: [],
  rechazada: ['pendiente'],
};

export interface Linea {
  id: number;
  tipo: string;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Cotizacion {
  id: number;
  nombre: string;
  correo: string;
  telefono: string;
  tipoServicio: string;
  ubicacion: string;
  descripcion: string;
  estado: EstadoCotizacion;
  subtotal: number | null;
  impuesto: number | null;
  total: number | null;
  cliente?: { id: number; nombre: string; correo: string } | null;
  proyecto?: { id: number; codigo: string; estado: string } | null;
  detalle?: Linea[];
}

export interface Historial {
  id: number;
  estadoAnterior: string | null;
  estadoNuevo: string;
  comentario: string | null;
  createdAt: string;
  autor: { id: number; nombre: string } | null;
}

export interface Cliente {
  id: number;
  nombre: string;
  correo: string;
  telefono: string;
  direccion: string | null;
  notas: string | null;
}

// Etapas del proyecto, en orden (mismas que models/Proyecto.ts del backend)
export type EstadoProyecto = 'Cotización enviada' | 'Cotización aceptada' | 'En ejecución' | 'Finalizado';
export const ESTADOS_PROYECTO: EstadoProyecto[] = ['Cotización enviada', 'Cotización aceptada', 'En ejecución', 'Finalizado'];

export interface Proyecto {
  id: number;
  codigo: string;
  clienteCorreo: string;
  estado: EstadoProyecto;
  notas: string | null;
  cotizacionId: number | null;
}

// Mensaje de error para mostrar (una sola implementación, en api/errores.ts)
export { mensajeError } from '../servicios/errores';

// Dinero: null significa "la cotización aún no tiene detalle"
export const dinero = (n: number | null | undefined): string => (n === null || n === undefined ? '—' : `L ${n.toFixed(2)}`);