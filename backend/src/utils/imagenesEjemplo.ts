import fs from 'fs';
import path from 'path';
import { Op } from 'sequelize';
import { CARPETA_IMAGENES } from '../middlewares/subida';
import Servicio from '../models/Servicio';
import FotoGaleria from '../models/FotoGaleria';

// Carpeta assets/ de la raíz del repositorio (mismas fotos que usa el sitio estático).
// Funciona igual desde src/ (ts-node) y desde dist/ (compilado): ambos están a la misma profundidad.
const CARPETA_ASSETS = path.join(__dirname, '..', '..', '..', 'assets');

/**
 * Copia una foto de assets/ a uploads/imagenes y devuelve su ruta pública (/uploads/imagenes/<prefijo>-...).
 * Cada uso (servicio, galería) lleva su propio prefijo: así, si el admin borra una foto de la galería,
 * no se borra también la imagen de un servicio que venía de la misma foto.
 * Si la foto ya se había copiado, no la vuelve a copiar. Si assets/ no existe (por ejemplo, en un hosting
 * donde solo se subió la carpeta backend), devuelve null y el seed sigue sin imagen.
 */
export function copiarImagenEjemplo(archivo: string, prefijo: string): string | null {
  const origen = path.join(CARPETA_ASSETS, archivo);
  if (!fs.existsSync(origen)) return null;
  const nombre = `ejemplo-${prefijo}-${archivo}`;
  const destino = path.join(CARPETA_IMAGENES, nombre);
  if (!fs.existsSync(destino)) fs.copyFileSync(origen, destino);
  return `/uploads/imagenes/${nombre}`;
}

/**
 * Vuelve a copiar las fotos de ejemplo que la base de datos usa y que faltan en el disco.
 * Heroku borra los archivos subidos cada vez que reinicia la aplicación (al desplegar, al despertar
 * y al menos una vez al día): sin esto, los servicios y la galería del seed quedarían sin imagen.
 * Las fotos que sube el administrador no se pueden recuperar así (ver docs/PUBLICAR_HEROKU.md).
 */
export async function restaurarImagenesEjemplo(): Promise<void> {
  const condicion = { imagen: { [Op.like]: '/uploads/imagenes/ejemplo-%' } };
  const filas = [
    ...(await Servicio.findAll({ where: condicion, attributes: ['imagen'] })),
    ...(await FotoGaleria.findAll({ where: condicion, attributes: ['imagen'] })),
  ];
  for (const { imagen } of filas) {
    const coincidencia = /^\/uploads\/imagenes\/ejemplo-([a-z]+)-(.+)$/.exec(imagen ?? '');
    if (coincidencia) copiarImagenEjemplo(coincidencia[2], coincidencia[1]);
  }
}
