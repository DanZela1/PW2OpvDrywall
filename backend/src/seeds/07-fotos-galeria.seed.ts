import type { Modelos } from '../models';
import { copiarImagenEjemplo } from '../utils/imagenesEjemplo';

// Fotos de trabajos reales que ya usa el sitio estático (carpeta assets/), para que la galería no aparezca vacía.
// [foto de assets/, título, categoría de galería (ver 03-categorias.seed.ts)]
const FOTOS: Array<[string, string, string]> = [
  ['imagen1.jpg', 'Sala con cielo terminado', 'Techado'],
  ['imagen2.jpg', 'Instalación de cielo con aislamiento', 'Aislamiento'],
  ['imagen3.jpg', 'Cielo con techo inclinado', 'Techado'],
  ['imagen4.jpg', 'Techo a dos aguas con paneles de yeso', 'Paneles de Yeso'],
  ['imagen5.jpg', 'Instalación de cielo en altura', 'Techado'],
  ['imagen6.jpg', 'Habitación lista para el acabado', 'Revestimiento de Paredes'],
  ['imagen7.jpg', 'Paredes y cielo con paneles de yeso', 'Paneles de Yeso'],
  ['imagen8.jpg', 'Estructura en edificio comercial', 'Estructura Comercial'],
  ['imagen9.jpg', 'Armado de la estructura de paredes', 'Estructura Residencial'],
  ['imagen10.jpg', 'Aislamiento antes de cerrar paredes', 'Aislamiento'],
  ['imagen11.jpg', 'Trabajo en altura con andamio', 'Estructura Residencial'],
  ['imagen12.jpg', 'Colocación de paneles de yeso', 'Paneles de Yeso'],
  ['imagen13.jpg', 'Estructura de madera de una vivienda', 'Estructura Residencial'],
];

// Se puede ejecutar varias veces sin duplicar: busca cada foto por su título
export default async ({ FotoGaleria, CategoriaGaleria }: Modelos): Promise<string> => {
  let cargadas = 0;
  for (const [archivo, titulo, nombreCategoria] of FOTOS) {
    if (await FotoGaleria.findOne({ where: { titulo } })) {
      cargadas++;
      continue;
    }
    const imagen = copiarImagenEjemplo(archivo, 'galeria');
    if (!imagen) continue; // sin carpeta assets/ no hay foto que cargar
    const categoria = await CategoriaGaleria.findOne({ where: { nombre: nombreCategoria } });
    await FotoGaleria.create({ titulo, imagen, categoriaId: categoria?.id ?? null });
    cargadas++;
  }
  return cargadas
    ? `Fotos de galería cargadas: ${cargadas}`
    : 'Fotos de galería: no se encontró la carpeta assets/ (se omiten las fotos de ejemplo)';
};
