import crypto from 'crypto';
import { Transaction } from 'sequelize';
import models from '../models';

const { Proyecto, ProyectoHistorial } = models;

// Código de seguimiento que ve el cliente: OPV-AÑO-NNNN (NNNN = id del proyecto)
export const codigoDeProyecto = (id: number): string => `OPV-${new Date().getFullYear()}-${String(id).padStart(4, '0')}`;

interface DatosProyecto {
  clienteCorreo: string;
  cotizacionId?: number | null;
  estado?: string;
  notas?: string | null;
}

/**
 * Crea un proyecto con su código y la primera fila del historial, dentro de la transacción recibida.
 * El código se arma con el id real del proyecto (no con "el máximo + 1"), así dos proyectos creados
 * a la vez nunca chocan. Mientras tanto se guarda un código temporal, porque la columna es obligatoria.
 */
export async function crearProyecto(
  datos: DatosProyecto,
  usuarioId: number | null,
  comentario: string,
  t: Transaction,
) {
  const proyecto = await Proyecto.create(
    { ...datos, clienteCorreo: datos.clienteCorreo.toLowerCase(), codigo: `TMP-${crypto.randomBytes(6).toString('hex')}` },
    { transaction: t },
  );
  await proyecto.update({ codigo: codigoDeProyecto(proyecto.id) }, { transaction: t });
  await ProyectoHistorial.create(
    { proyectoId: proyecto.id, estadoAnterior: null, estadoNuevo: proyecto.estado, comentario, usuarioId },
    { transaction: t },
  );
  return proyecto;
}
