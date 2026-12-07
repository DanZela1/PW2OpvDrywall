import type { Modelos } from '../models';
import { copiarImagenEjemplo } from '../utils/imagenesEjemplo';

// [nombre, descripción, categoría, precio base de EJEMPLO por m² en lempiras (el equipo debe ajustarlo a sus precios reales),
//  foto de assets/ (la misma que usa el sitio estático en nuestrosProgramas.html)]
const SERVICIOS: Array<[string, string, string, number, string]> = [
  ['Estructura Residencial', 'Estructuras de drywall para viviendas', 'Construcción', 250, 'imagen7.jpg'],
  ['Estructura Comercial', 'Estructuras de drywall para locales y oficinas', 'Construcción', 280, 'imagen8.jpg'],
  ['Aislamiento', 'Aislamiento térmico y acústico', 'Acabados', 120, 'imagen11.jpg'],
  ['Paneles de Yeso', 'Instalación de paneles de yeso', 'Construcción', 180, 'imagen12.jpg'],
  ['Revestimiento de Paredes', 'Revestimiento y acabado de paredes', 'Acabados', 150, 'imagen9.jpg'],
  ['Techado', 'Instalación de cielos y techos', 'Construcción', 220, 'imagen3.jpg'],
];

// Carga los 6 servicios iniciales; se puede ejecutar varias veces sin duplicar (findOrCreate).
// Si un servicio ya existía sin precio base o sin imagen, se le pone el de ejemplo (nunca pisa lo que ya se definió).
export default async ({ Usuario, Servicio }: Modelos): Promise<string> => {
  const admin = await Usuario.findOne({ where: { rol: 'admin' }, order: [['id', 'ASC']] });
  for (const [nombre, descripcion, categoria, precioBase, foto] of SERVICIOS) {
    const [servicio] = await Servicio.findOrCreate({
      where: { nombre },
      defaults: { descripcion, categoria, precioBase, usuarioId: admin?.id ?? null },
    });
    if (servicio.precioBase === null) await servicio.update({ precioBase });
    if (!servicio.imagen) {
      const imagen = copiarImagenEjemplo(foto, 'servicio');
      if (imagen) await servicio.update({ imagen });
    }
  }
  return `Servicios cargados: ${SERVICIOS.length} (precios base de ejemplo)`;
};
