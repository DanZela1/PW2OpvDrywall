import { body, texto, correo } from './comunes';

// Nombre legible de cada campo de contraseña para los mensajes de error
const NOMBRE_PASSWORD: Record<string, string> = { password: 'La contraseña', nueva: 'La nueva contraseña' };

export const password = (campo = 'password') => {
  const nombre = NOMBRE_PASSWORD[campo] ?? campo;
  return body(campo)
    .exists({ values: 'null' }).withMessage(`${nombre} es obligatoria`).bail()
    .isString().withMessage(`${nombre} debe ser texto`).bail()
    .isLength({ min: 6, max: 72 }).withMessage(`${nombre} debe tener entre 6 y 72 caracteres`);
};

export const registro = [texto('nombre'), correo(), password()];

export const login = [
  correo(),
  body('password')
    .exists({ values: 'null' }).withMessage('La contraseña es obligatoria').bail()
    .isString().withMessage('La contraseña debe ser texto'),
];

export const olvidePassword = [correo()];

export const restablecerPassword = [
  body('token')
    .exists({ values: 'null' }).withMessage('El enlace de recuperación no es válido (falta el token)').bail()
    .isString().withMessage('El enlace de recuperación no es válido').bail()
    .isLength({ min: 20, max: 1000 }).withMessage('token inválido'),
  password('password'),
];

export const cambiarPassword = [
  body('actual')
    .exists({ values: 'null' }).withMessage('La contraseña actual es obligatoria').bail()
    .isString().withMessage('La contraseña actual debe ser texto'),
  password('nueva'),
];
