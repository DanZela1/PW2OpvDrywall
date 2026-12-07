import { body, param, query, ValidationChain } from 'express-validator';

// Reglas reutilizables de express-validator: cada validator del proyecto solo las combina.

type Opciones = { max?: number; requerido?: boolean };

// Nombre legible de cada campo para los mensajes de error (los ve la persona en los formularios).
// Si un campo no está en la lista, se usa "el campo <nombre>".
// Los mensajes evitan concordar en género ("Falta la ubicación", "El teléfono debe tener...").
const ETIQUETAS: Record<string, string> = {
  nombre: 'el nombre',
  correo: 'el correo',
  telefono: 'el teléfono',
  tipoServicio: 'el tipo de servicio',
  ubicacion: 'la ubicación',
  descripcion: 'la descripción',
  mensaje: 'el mensaje',
  experiencia: 'la experiencia',
  texto: 'el texto',
  titulo: 'el título',
  pregunta: 'la pregunta',
  respuesta: 'la respuesta',
  categoria: 'la categoría',
  categoriaId: 'la categoría',
  contacto: 'el contacto',
  direccion: 'la dirección',
  notas: 'el texto de las notas',
  comentario: 'el comentario',
  codigo: 'el código',
  clienteCorreo: 'el correo del cliente',
  'cliente.nombre': 'el nombre del cliente',
  'cliente.correo': 'el correo del cliente',
  'cliente.telefono': 'el teléfono del cliente',
  'cliente.direccion': 'la dirección del cliente',
  precioBase: 'el precio base',
  precioUnitario: 'el precio unitario',
  unidad: 'la unidad',
  estado: 'el estado',
  rol: 'el rol',
  activo: 'el campo activo',
  activa: 'el campo activa',
  leido: 'el campo leído',
  aplicarImpuesto: 'el campo aplicarImpuesto',
};
const nombreCampo = (campo: string): string => ETIQUETAS[campo] ?? `el campo ${campo}`;
/** Nombre del campo al inicio de la frase: "El teléfono" */
const etiqueta = (campo: string): string => {
  const n = nombreCampo(campo);
  return n.charAt(0).toUpperCase() + n.slice(1);
};
/** Mensaje de campo obligatorio o vacío: "Falta la ubicación" */
const falta = (campo: string): string => `Falta ${nombreCampo(campo)}`;

export const id: ValidationChain[] = [
  param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo').toInt(),
];

export const paginacion: ValidationChain[] = [
  query('pagina').optional().isInt({ min: 1 }).withMessage('pagina debe ser un entero mayor o igual a 1').toInt(),
  query('limite').optional().isInt({ min: 1, max: 100 }).withMessage('limite debe estar entre 1 y 100').toInt(),
];

// Búsqueda, rango de fechas y orden de los listados (se combinan con `paginacion`)
export const busqueda: ValidationChain[] = [
  query('q').optional().isString().trim().isLength({ min: 1, max: 100 }).withMessage('q debe tener entre 1 y 100 caracteres'),
  query('desde').optional().isISO8601().withMessage('desde debe ser una fecha válida (AAAA-MM-DD)').toDate(),
  query('hasta').optional().isISO8601().withMessage('hasta debe ser una fecha válida (AAAA-MM-DD)')
    // si solo viene la fecha (AAAA-MM-DD), incluye todo ese día
    .customSanitizer((v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T23:59:59.999Z` : v))
    .toDate(),
];

// Orden: solo se aceptan las columnas de la lista, así nadie puede ordenar por campos internos
export const ordenable = (campos: readonly string[]): ValidationChain[] => [
  query('ordenarPor').optional().isIn(campos).withMessage(`ordenarPor debe ser uno de: ${campos.join(', ')}`),
  query('dir').optional().toLowerCase().isIn(['asc', 'desc']).withMessage('dir debe ser asc o desc'),
];

// Campo obligatorio (debe existir) u opcional (solo se valida si viene)
const inicio = (campo: string, requerido: boolean): ValidationChain =>
  requerido
    ? body(campo).exists({ values: 'null' }).withMessage(falta(campo)).bail()
    : body(campo).optional();

export const texto = (campo: string, { max = 100, requerido = true }: Opciones = {}): ValidationChain =>
  inicio(campo, requerido)
    .isString().withMessage(`${etiqueta(campo)} debe ser texto`).bail()
    .trim().notEmpty().withMessage(falta(campo)).bail()
    .isLength({ max }).withMessage(`${etiqueta(campo)} no puede superar ${max} caracteres`);

export const correo = (campo = 'correo', { requerido = true }: Opciones = {}): ValidationChain =>
  inicio(campo, requerido)
    .isString().withMessage(`${etiqueta(campo)} debe ser texto`).bail()
    .trim().toLowerCase()
    .isEmail().withMessage(`${etiqueta(campo)} debe ser un correo válido`).bail()
    .isLength({ max: 120 }).withMessage(`${etiqueta(campo)} no puede superar 120 caracteres`);

export const telefono = (campo = 'telefono', { requerido = true }: Opciones = {}): ValidationChain =>
  inicio(campo, requerido)
    .isString().withMessage(`${etiqueta(campo)} debe ser texto`).bail()
    .trim().matches(/^\d{8,10}$/).withMessage(`${etiqueta(campo)} debe tener entre 8 y 10 dígitos`);

export const enumerado = (campo: string, valores: readonly string[], { requerido = true }: Opciones = {}): ValidationChain =>
  inicio(campo, requerido).isIn(valores).withMessage(`${etiqueta(campo)} debe ser uno de: ${valores.join(', ')}`);

// Número decimal (precios y cantidades). `nullable` permite enviar null para vaciar el campo.
export const numero = (
  campo: string,
  { min = 0, max = 99999999, requerido = true, nullable = false }: { min?: number; max?: number; requerido?: boolean; nullable?: boolean } = {},
): ValidationChain => {
  const base = requerido ? body(campo).exists({ values: nullable ? 'undefined' : 'null' }).withMessage(falta(campo)).bail() : body(campo).optional({ nullable });
  return base
    .isFloat({ min, max }).withMessage(`${etiqueta(campo)} debe ser un número entre ${min} y ${max}`)
    .toFloat();
};

// Entero positivo que apunta a un registro de otra tabla (categoriaId, proyectoId...)
export const referencia = (campo: string, { requerido = false, nullable = false }: { requerido?: boolean; nullable?: boolean } = {}): ValidationChain => {
  const base = requerido ? body(campo).exists({ values: 'null' }).withMessage(falta(campo)).bail() : body(campo).optional({ nullable });
  return base.isInt({ min: 1 }).withMessage(`${etiqueta(campo)} debe ser un entero positivo`).toInt();
};

export const booleano = (campo: string, { requerido = false }: Opciones = {}): ValidationChain =>
  inicio(campo, requerido).isBoolean().withMessage(`${etiqueta(campo)} debe ser true o false`).toBoolean();

// En las actualizaciones (PUT) exige que se envíe al menos un campo
// (un archivo adjunto cuenta como cambio, para poder reemplazar solo la imagen o el CV)
export const alMenosUnCampo: ValidationChain = body()
  .custom((valor, { req }) => !!req.file || (valor && typeof valor === 'object' && Object.keys(valor).length > 0))
  .withMessage('Envía al menos un campo o un archivo para actualizar');

export { body, query };
