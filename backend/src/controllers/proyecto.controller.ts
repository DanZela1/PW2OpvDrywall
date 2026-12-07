import { matchedData } from 'express-validator';
import models from '../models';
import ApiError from '../utils/ApiError';
import crearCrud from '../utils/crudFactory';
import h from '../utils/asyncHandler';
import { crearProyecto } from '../utils/proyectos';
import { ProyectoHistorialInstancia } from '../models/ProyectoHistorial';
import { notificarProyectoCreado, notificarCambioEstadoProyecto } from '../utils/notificaciones';

const { Proyecto, Cotizacion, ProyectoHistorial, Usuario, sequelize } = models;

const crud = crearCrud(Proyecto, {
  nombre: 'Proyecto',
  camposBusqueda: ['codigo', 'clienteCorreo'],
  include: [{ model: Cotizacion, as: 'cotizacion', attributes: ['id', 'nombre', 'tipoServicio', 'estado'] }],
});

// POST / (admin): crea el proyecto, genera el código OPV-AÑO-NNNN, abre su historial y le manda el código al cliente
const crear = h(async (req, res) => {
  const { comentario, ...datos } = matchedData(req, { locations: ['body'] });

  // Si no se envía correo pero sí la cotización, se toma el correo (y el nombre) de la cotización
  const cotizacion = datos.cotizacionId ? await Cotizacion.findByPk(datos.cotizacionId) : null;
  if (!datos.clienteCorreo && cotizacion) datos.clienteCorreo = cotizacion.correo;

  // Una cotización genera como máximo un proyecto: se avisa con un mensaje claro en vez del error de la base
  if (cotizacion) {
    const existente = await Proyecto.findOne({ where: { cotizacionId: cotizacion.id } });
    if (existente) {
      throw new ApiError(409, `La cotización #${cotizacion.id} ya tiene el proyecto ${existente.codigo}`);
    }
    // Si la cotización ya fue aceptada y no se indicó etapa, el proyecto empieza en "Cotización aceptada"
    if (!datos.estado && cotizacion.estado === 'aceptada') datos.estado = 'Cotización aceptada';
  }

  const proyecto = await sequelize.transaction((t) =>
    crearProyecto(datos as Parameters<typeof crearProyecto>[0], req.user!.id, comentario || 'Proyecto creado', t),
  );

  notificarProyectoCreado(proyecto, { nombre: cotizacion?.nombre, cotizacionId: cotizacion?.id });
  res.status(201).json(await crud.buscar(proyecto.id));
});

// PUT /:id (admin): edita el proyecto. Si cambia el estado (o se envía un comentario de avance) queda
// una fila en el historial; si cambia el estado, además se avisa al cliente por correo.
const actualizar = h(async (req, res) => {
  const { comentario, ...datos } = matchedData(req, { locations: ['body'] });

  const { proyecto, cambioEstado } = await sequelize.transaction(async (t) => {
    const actual = await Proyecto.findByPk(req.params.id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!actual) throw new ApiError(404, `No se encontró proyecto con id ${req.params.id}`);

    const anterior = actual.estado;
    await actual.update(datos, { transaction: t });
    const cambio = !!datos.estado && datos.estado !== anterior;

    if (cambio || comentario) {
      await ProyectoHistorial.create(
        {
          proyectoId: actual.id,
          estadoAnterior: anterior,
          estadoNuevo: actual.estado,
          comentario: comentario || null,
          usuarioId: req.user!.id,
        },
        { transaction: t },
      );
    }
    return { proyecto: actual, cambioEstado: cambio };
  });

  if (cambioEstado) notificarCambioEstadoProyecto(proyecto, comentario);
  res.json(await crud.buscar(proyecto.id));
});

// GET /:id/historial (admin): línea de tiempo completa del proyecto
const historial = h(async (req, res) => {
  await crud.buscar(req.params.id); // 404 si el proyecto no existe
  res.json(
    await ProyectoHistorial.findAll({
      where: { proyectoId: req.params.id },
      include: [{ model: Usuario, as: 'autor', attributes: ['id', 'nombre'] }],
      order: [['id', 'ASC']],
    }),
  );
});

// POST /consulta (público): el cliente consulta su proyecto con correo + código
const consultar = h(async (req, res) => {
  const { correo, codigo } = matchedData(req, { locations: ['body'] });
  const proyecto = await Proyecto.findOne({ where: { codigo, clienteCorreo: correo } });
  // El mismo 404 si falla el código o el correo, para no revelar cuál dato falló
  if (!proyecto) throw new ApiError(404, 'Proyecto no encontrado');
  const pasos = await ProyectoHistorial.findAll({ where: { proyectoId: proyecto.id }, order: [['id', 'ASC']] });
  res.json({
    codigo: proyecto.codigo,
    estado: proyecto.estado,
    ultimaActualizacion: proyecto.updatedAt,
    // Línea de tiempo para el cliente: solo estado, fecha y comentario (sin autor ni notas internas)
    historial: pasos.map((p: ProyectoHistorialInstancia) => ({ estado: p.estadoNuevo, fecha: p.createdAt, comentario: p.comentario })),
    contacto: 'opvdrywall@gmail.com',
  });
});

export default Object.assign(crud, { crear, actualizar, historial, consultar });
