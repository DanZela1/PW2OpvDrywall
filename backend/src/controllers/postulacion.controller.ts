import fs from 'fs';
import path from 'path';
import { matchedData } from 'express-validator';
import models from '../models';
import ApiError from '../utils/ApiError';
import crearCrud from '../utils/crudFactory';
import h from '../utils/asyncHandler';
import { CARPETA_CV, borrarCV } from '../middlewares/subida';
import { notificarNuevaPostulacion, notificarCambioEstadoPostulacion } from '../utils/notificaciones';

const { Postulacion } = models;

const crud = crearCrud(Postulacion, {
  nombre: 'Postulación',
  camposBusqueda: ['nombre', 'correo', 'telefono'],
  // Guarda el nombre del CV subido (el archivo queda en uploads/cv, que no es público)
  antesDeCrear: (req, datos) => ({ ...datos, ...(req.file && { cv: req.file.filename }) }),
  // Si llega un CV nuevo, reemplaza (y borra) el anterior
  antesDeActualizar: (req, datos, registro) => {
    if (!req.file) return datos;
    borrarCV((registro as any).cv);
    return { ...datos, cv: req.file.filename };
  },
  // Al eliminar la postulación, también se elimina su CV del disco
  antesDeEliminar: (_req, registro) => borrarCV(registro.cv),
});

// POST / (público): guarda la postulación (y su CV), confirma al postulante y avisa al equipo por correo en segundo plano
const crear = h(async (req, res) => {
  const datos = matchedData(req, { locations: ['body'] });
  const creada = await Postulacion.create({ ...datos, ...(req.file && { cv: req.file.filename }) });
  notificarNuevaPostulacion(creada);
  res.status(201).json(await crud.buscar(creada.id));
});

// GET /:id/cv: descarga el CV (solo administradores)
const descargarCV = h(async (req, res) => {
  const postulacion = await crud.buscar(req.params.id);
  if (!postulacion.cv) throw new ApiError(404, 'Esta postulación no tiene CV adjunto');
  const ruta = path.join(CARPETA_CV, path.basename(postulacion.cv));
  if (!fs.existsSync(ruta)) throw new ApiError(404, 'El archivo del CV ya no existe en el servidor');
  res.download(ruta, `CV-postulacion-${postulacion.id}${path.extname(ruta)}`);
});

// PATCH /:id/estado: nueva, revisada, aceptada o rechazada
const cambiarEstado = h(async (req, res) => {
  const postulacion = await Postulacion.findByPk(req.params.id);
  if (!postulacion) throw new ApiError(404, 'No se encontró la postulación indicada');
  const { estado } = matchedData(req, { locations: ['body'] });
  const cambio = postulacion.estado !== estado;
  await postulacion.update({ estado });
  // Solo se avisa si el estado realmente cambió (el correo sale en segundo plano, después de guardar)
  if (cambio) notificarCambioEstadoPostulacion(postulacion, estado);
  res.json({ id: postulacion.id, estado: postulacion.estado });
});

export default Object.assign(crud, { crear, cambiarEstado, descargarCV });
