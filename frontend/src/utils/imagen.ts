// Prepara una foto para subirla: cualquier imagen que el navegador pueda abrir (JPG, PNG, WebP, AVIF, GIF…)
// se reduce a un máximo de 1280 px y se convierte a JPEG. Así las fotos del celular (que suelen pesar varios MB
// o venir en formatos que la API no acepta) se pueden enviar sin que la persona tenga que editarlas.
const LADO_MAXIMO = 1280;

export async function prepararFoto(archivo: File): Promise<File> {
  if (!archivo.type.startsWith('image/')) throw new Error('El archivo seleccionado no es una imagen.');

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(archivo);
  } catch {
    throw new Error('No se pudo leer la imagen. Prueba con otra foto en formato JPG o PNG.');
  }

  const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
  const ancho = Math.round(bitmap.width * escala);
  const alto = Math.round(bitmap.height * escala);

  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  if (!ctx) throw new Error('No se pudo procesar la imagen.');
  ctx.fillStyle = '#fff'; // las transparencias (PNG) quedan sobre fondo blanco al pasar a JPEG
  ctx.fillRect(0, 0, ancho, alto);
  ctx.drawImage(bitmap, 0, 0, ancho, alto);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, 'image/jpeg', 0.85));
  if (!blob) throw new Error('No se pudo procesar la imagen.');

  const nombre = archivo.name.replace(/\.[^.]+$/, '') || 'foto';
  return new File([blob], `${nombre}.jpg`, { type: 'image/jpeg' });
}
