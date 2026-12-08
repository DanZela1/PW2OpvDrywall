# OPV Drywall: documentación completa del proyecto

> **Para quién es este documento:** para cualquier persona que necesite entender, instalar, usar o modificar el sistema de OPV Drywall: integrantes del equipo, docentes que evalúan el proyecto o personas que se incorporen después.
> No hace falta haber visto el código antes: cada parte explica primero **qué hace** y luego **cómo lo hace**, con capturas de pantalla, diagramas y fragmentos del código real.

---

## Índice

1. [¿Qué es OPV Drywall?](#1-qué-es-opv-drywall)
2. [Las tres partes del sistema](#2-las-tres-partes-del-sistema)
3. [Tecnologías utilizadas](#3-tecnologías-utilizadas)
4. [Estructura de carpetas](#4-estructura-de-carpetas)
5. [Instalación y puesta en marcha](#5-instalación-y-puesta-en-marcha)
6. [Roles y permisos](#6-roles-y-permisos)
7. [Base de datos](#7-base-de-datos)
8. [La API (backend) por dentro](#8-la-api-backend-por-dentro)
9. [La app React (frontend) por dentro](#9-la-app-react-frontend-por-dentro)
10. [El sitio público (Handlebars)](#10-el-sitio-público-handlebars)
11. [Flujos de trabajo paso a paso](#11-flujos-de-trabajo-paso-a-paso)
12. [Correos automáticos](#12-correos-automáticos)
13. [Referencia de la API](#13-referencia-de-la-api)
14. [Seguridad](#14-seguridad)
15. [Publicación (despliegue)](#15-publicación-despliegue)
16. [Verificación y pruebas](#16-verificación-y-pruebas)
17. [Solución de problemas](#17-solución-de-problemas)
18. [Glosario](#18-glosario)

---

## 1. ¿Qué es OPV Drywall?

**OPV Drywall** es una empresa hondureño-canadiense de instalación y acabado de *drywall* (tablayeso). Este proyecto es su sistema web y cubre tres necesidades:

| Necesidad | Cómo la resuelve el sistema |
|---|---|
| **Dar a conocer la empresa** | Sitio público con servicios, galería de trabajos, testimonios, preguntas frecuentes y contacto. |
| **Recibir y gestionar cotizaciones** | Cualquier persona pide una cotización desde un formulario. El equipo la revisa, le pone precios línea por línea (con impuesto ISV del 15 %), la envía y, si el cliente la acepta, se convierte en un **proyecto**. |
| **Dar seguimiento a los proyectos** | Cada proyecto recibe un código (por ejemplo `OPV-2026-0001`). Con ese código y su correo, el cliente consulta en qué etapa va su obra, sin necesidad de llamar. |

Además, el sistema permite **postular a un empleo** (con CV adjunto), **dejar testimonios** (que el administrador aprueba antes de publicarlos), y tiene un **panel de administración** completo con estadísticas.

![Sitio público de OPV Drywall](img/01-sitio-inicio.jpg)
*Figura 1. Página de inicio del sitio público.*

---

## 2. Las tres partes del sistema

El repositorio contiene **tres aplicaciones** que trabajan juntas:

![Arquitectura general](img/d1-arquitectura.png)
*Figura 2. Cómo se conectan las partes del sistema.*

| Parte | Carpeta | Puerto local | Para qué sirve |
|---|---|---|---|
| **Sitio público** | raíz (`html/`, `partials/`, `styles/`) | `5173` | Páginas informativas hechas con HTML + Handlebars + LESS. Su formulario de cotización envía los datos a la API. |
| **App React** | `frontend/` | `5174` | Aplicación interactiva: cuentas de cliente, consulta de proyectos, recuperación de contraseña y **panel de administración**. |
| **API REST** | `backend/` | `3000` | El "cerebro": guarda los datos en MySQL, valida, controla quién puede hacer qué, guarda archivos y envía correos. Las dos interfaces anteriores le piden todo a ella. |

![App React](img/02-app-inicio.jpg)
*Figura 2b. Inicio de la app React: el menú superior es público y la segunda franja cambia según la sesión.*

**Idea clave:** el sitio y la app **no guardan datos**. Solo muestran pantallas y le hacen peticiones a la API, que es la única que habla con la base de datos. Así, una regla de negocio (por ejemplo, "una cotización aceptada no se puede editar") vive en **un solo lugar** y se cumple sin importar desde dónde llegue la petición.

---

## 3. Tecnologías utilizadas

### Backend (API)

| Tecnología | Para qué se usa |
|---|---|
| **Node.js + Express** | Servidor web y rutas HTTP. |
| **TypeScript** | JavaScript con tipos: detecta errores antes de ejecutar. |
| **Sequelize + mysql2** | ORM: se trabaja con modelos (`Cotizacion.create(...)`) en vez de escribir SQL a mano. |
| **MySQL / MariaDB** | Base de datos relacional. |
| **express-validator** | Valida todo lo que llega (body, parámetros y query). |
| **Passport + passport-jwt + jsonwebtoken** | Inicio de sesión con tokens JWT. |
| **bcryptjs** | Cifra las contraseñas (nunca se guardan en texto plano). |
| **Multer** | Recibe archivos (imágenes y CV). |
| **Nodemailer** | Envía correos por SMTP. |
| **Swagger (swagger-jsdoc + swagger-ui-express)** | Documentación interactiva de la API en `/api-docs`. |
| **morgan** | Muestra en consola cada petición recibida. |
| **nodemon + ts-node** | Reinicia el servidor solo al guardar cambios. |
| **express-rate-limit** | Limita los intentos por IP (evita abusos). |

### Frontend (App React)

| Tecnología | Para qué se usa |
|---|---|
| **React 18** | Interfaz por componentes. |
| **TypeScript (modo estricto)** | Tipos en todo el código, sin `any`. |
| **Vite** | Servidor de desarrollo rápido y compilación. |
| **React Router (HashRouter)** | Navegación entre pantallas (`/#/cotizar`, `/#/admin`...). |
| **Axios** | Peticiones HTTP a la API, con el token agregado automáticamente. |
| **LESS** | Estilos (reutiliza los del sitio público). |

### Sitio público

| Tecnología | Para qué se usa |
|---|---|
| **Vite + vite-plugin-handlebars** | Arma las páginas HTML con partes comunes (cabecera y pie). |
| **LESS + PurgeCSS** | Estilos, eliminando el CSS que no se usa. |
| **TypeScript (`javascript/javascript.ts`)** | Formulario de cotización que envía los datos a la API. |

---

## 4. Estructura de carpetas

```
PW2OpvDrywall/
├── index.html, html/           Páginas del sitio público
├── partials/                   Cabecera y pie compartidos (Handlebars)
├── styles/                     Estilos LESS (los usa también React)
├── javascript/                 Script del formulario de cotización del sitio público
├── assets/                     Imágenes y logos
├── scripts/setup.ts            Instala todo y crea los .env que falten
├── vite.config.ts              Configuración del sitio público
│
├── backend/                    ── API REST ──
│   ├── src/
│   │   ├── config/             Conexión a MySQL, Passport (JWT), Swagger
│   │   ├── models/             Una tabla = un modelo de Sequelize
│   │   ├── validators/         Reglas de express-validator por módulo
│   │   ├── middlewares/        auth, validar, errorHandler, subida (Multer), limitador
│   │   ├── controllers/        Lógica de cada módulo
│   │   ├── routes/             Rutas + documentación Swagger
│   │   ├── utils/              CRUD genérico, correos, plantillas, proyectos...
│   │   ├── seeds/              Datos iniciales (admin, servicios, galería...)
│   │   ├── app.ts              Arma la aplicación Express
│   │   └── server.ts           Conecta a la base y arranca el servidor
│   ├── uploads/                Archivos subidos (no se sube a GitHub)
│   └── .env.example            Plantilla de configuración
│
├── frontend/                   ── App React ──
│   └── src/
│       ├── paginas/            Una pantalla por archivo: publicas/, cuenta/, admin/
│       ├── componentes/        Piezas reutilizables (Tabla, BotonEnviar, Layout...)
│       ├── hooks/              usarSesion, usarLista
│       ├── servicios/          Comunicación con la API y manejo de la sesión
│       ├── tipos/              Interfaces TypeScript compartidas
│       ├── utils/              Formato de fechas, dinero y estados
│       ├── App.tsx             Todas las rutas
│       └── main.tsx            Punto de entrada
│
├── docs/                       Documentación (este archivo y otros)
└── .github/workflows/deploy.yml  Publicación automática en GitHub Pages
```

---

## 5. Instalación y puesta en marcha

### 5.1 Requisitos

- **Node.js 22** o superior.
- **MySQL 8** o **MariaDB** encendido (por ejemplo, con XAMPP).
- Opcional: una cuenta de correo con SMTP (Gmail con "contraseña de aplicación") para que salgan los correos.

### 5.2 Primera instalación

```bash
git clone https://github.com/DanZela1/PW2OpvDrywall.git
cd PW2OpvDrywall
npm install
```

`npm install` en la raíz hace **todo**: instala las dependencias del sitio, del backend y del frontend, y crea `backend/.env` y `frontend/.env` copiando sus `.env.example` (lo hace `scripts/setup.ts`).

### 5.3 Configurar `backend/.env`

Abre `backend/.env` y revisa como mínimo:

```ini
# Base de datos (en XAMPP normalmente root y contraseña vacía)
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=opv_drywall
DB_USER=root
DB_PASSWORD=

# Seguridad
JWT_SECRET=pon_aqui_una_frase_larga_y_secreta
JWT_EXPIRES_IN=8h
ADMIN_PASSWORD=UnaClaveSegura2026     # mínimo 12 caracteres

# Direcciones que usan los correos
FRONTEND_URL=http://localhost:5173    # sitio público
APP_URL=http://localhost:5174         # app React (enlaces de recuperar contraseña, consultar proyecto)

# Correo (opcional; sin esto la API funciona igual pero no envía correos)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=tu_correo@gmail.com
SMTP_PASS=las16letrasdelacontraseña
CORREO_ADMIN=correo_del_equipo@gmail.com
```

> La base de datos **se crea sola** si no existe. Las tablas también.

### 5.4 Cargar los datos iniciales

```bash
npm run seed --prefix backend
```

Esto crea:

- el **administrador** `admin@opvdrywall.com` con la contraseña de `ADMIN_PASSWORD`,
- los **servicios** con su imagen,
- las **categorías** y **13 fotos** de la galería,
- **preguntas frecuentes**, **testimonios** de ejemplo y **materiales** con precio.

Se puede ejecutar varias veces sin duplicar nada.

### 5.5 Arrancar todo

```bash
npm start
```

Se levantan las tres partes a la vez:

| Dirección | Qué abre |
|---|---|
| http://localhost:5173 | Sitio público |
| http://localhost:5174 | App React |
| http://localhost:3000/api-docs | Documentación interactiva de la API |
| http://localhost:3000/api/salud | Comprobación rápida: debe responder `{"ok":true,...}` |

### 5.6 Otros comandos útiles (desde la raíz)

| Comando | Qué hace |
|---|---|
| `npm start` | Sitio + API + App React |
| `npm run dev:api` | Solo sitio + API |
| `npm run setup` | Reinstala todo y crea los `.env` que falten |
| `npm run typecheck:all` | Revisa los tipos de TypeScript de las tres partes |
| `npm run build:all` | Compila las tres partes |
| `npm run docs:check --prefix backend` | Comprueba que **todas** las rutas estén documentadas en Swagger |

---

## 6. Roles y permisos

El sistema distingue tres tipos de personas:

| Rol | Cómo se obtiene | Qué puede hacer |
|---|---|---|
| **Visitante** | Cualquiera, sin iniciar sesión | Ver el sitio, pedir cotizaciones, consultar un proyecto con correo + código, escribir a contacto, dejar testimonios, postular a un empleo. |
| **Cliente** | Se registra en `#/registro` | Todo lo del visitante, más: ver **"Mis cotizaciones"** con su estado, montos y enlace a su proyecto; cambiar su contraseña. Sus datos se rellenan solos al cotizar. |
| **Administrador** | Lo crea el *seed* o otro administrador | Todo el panel: cotizaciones, proyectos, clientes, servicios, materiales, galería, testimonios, preguntas, postulaciones, mensajes, usuarios y estadísticas. |

**¿Cómo se hace cumplir?** En dos niveles:

1. **En la API (lo importante):** cada ruta indica quién puede usarla.
   ```ts
   // backend/src/routes/contacto.routes.ts
   router.post('/', limitePublico, v.crear, validar, c.crear);              // público
   router.get('/', auth, soloAdmin, v.listar, validar, c.listar);           // solo admin
   ```
   Sin token → **401**. Con token de cliente en una ruta de admin → **403**.
2. **En la app React (comodidad):** las pantallas de cliente y de administración están envueltas en `<RutaProtegida rol="...">`, que manda al login a quien no tenga sesión y devuelve a la pantalla pedida después de iniciar sesión.

---

## 7. Base de datos

### 7.1 Diagrama

![Modelo de datos](img/d3-modelo-datos.png)
*Figura 3. Tablas principales y cómo se relacionan.*

### 7.2 Descripción de las tablas

| Tabla | Qué guarda | Detalles importantes |
|---|---|---|
| `usuarios` | Cuentas para iniciar sesión | `rol` es `admin` o `cliente`. La contraseña se guarda como `passwordHash` (bcrypt). |
| `clientes` | Ficha comercial de cada cliente | Se crea **sola** la primera vez que alguien cotiza con ese correo. |
| `cotizaciones` | Solicitudes de cotización | `estado`: `pendiente`, `en_revision`, `enviada`, `aceptada`, `rechazada`. Guarda `subtotal`, `impuesto` y `total`. |
| `cotizacion_detalle` | Líneas de cada cotización | Tipo `servicio`, `material` (del catálogo) o `manual` (texto libre). `subtotal = cantidad × precioUnitario`. |
| `cotizacion_historial` | Cada cambio de estado | Quién lo hizo, de qué estado a cuál y con qué comentario. |
| `proyectos` | Obras en curso | `codigo` único `OPV-AAAA-NNNN`. Etapas: *Cotización enviada → Cotización aceptada → En ejecución → Finalizado*. Máximo **un proyecto por cotización**. |
| `proyecto_historial` | Avances del proyecto | El cliente ve estado, fecha y comentario (no las notas internas). |
| `servicios` | Catálogo de servicios | Con imagen y precio base (el precio solo lo ve el admin). |
| `materiales` | Catálogo de materiales | Unidad y precio unitario (para armar cotizaciones). |
| `categorias_galeria` / `fotos_galeria` | Galería de trabajos | Cada foto pertenece a una categoría; se filtran por categoría en la app. |
| `testimonios` | Opiniones de clientes | Nacen `pendiente`; solo se publican al estar `aprobado`. |
| `preguntas_frecuentes` | FAQ | Con `orden` para decidir en qué posición aparecen. |
| `contactos` | Mensajes del formulario de contacto | Marca `leido`. |
| `postulaciones` | Solicitudes de empleo | Con CV adjunto; estado `nueva`, `revisada`, `aceptada`, `rechazada`. |

### 7.3 Cómo se definen los modelos

Cada tabla tiene un archivo en `backend/src/models/`. Ejemplo resumido:

```ts
// backend/src/models/Proyecto.ts
export const ESTADOS = ['Cotización enviada', 'Cotización aceptada', 'En ejecución', 'Finalizado'] as const;

const Proyecto = sequelize.define<ProyectoInstancia>('Proyecto', {
  id:            { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo:        { type: DataTypes.STRING(20), allowNull: false, unique: true },
  clienteCorreo: { type: DataTypes.STRING(120), allowNull: false, validate: { isEmail: true } },
  estado:        { type: DataTypes.ENUM(...ESTADOS), allowNull: false, defaultValue: 'Cotización enviada' },
  notas:         { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'proyectos' });
```

`models/index.ts` carga **automáticamente** todos los modelos de la carpeta y crea sus relaciones, así que agregar una tabla nueva no obliga a tocar otros archivos.

---

## 8. La API (backend) por dentro

### 8.1 El recorrido de una petición

Toda petición pasa por la misma cadena de pasos (*middlewares*). Entender este recorrido es entender la API:

![Recorrido de una petición](img/d2-ciclo-peticion.png)
*Figura 4. Cada petición atraviesa estos pasos en orden; si uno falla, salta directo a `errorHandler`.*

Así se ve en el código; cada ruta declara su cadena de izquierda a derecha:

```ts
//          ruta     auth  permiso    validaciones  ¿hubo errores?  controlador
router.put('/:id',   auth, soloAdmin, v.actualizar, validar,        c.actualizar);
```

Y `app.ts` arma la aplicación en este orden:

```ts
// backend/src/app.ts (resumido)
app.use(cors({ origin: origenes }));      // solo sitios permitidos pueden llamar a la API
app.use(morgan('dev'));                   // registra cada petición en consola
app.use(express.json({ limit: '100kb' }));
configurarPassport();                     // estrategia JWT
app.use(passport.initialize());
setupSwagger(app);                        // /api-docs
app.use('/uploads/imagenes', express.static(CARPETA_IMAGENES));  // imágenes públicas
app.use('/api', routes);                  // todas las rutas
app.use(notFound);                        // 404 para rutas que no existen
app.use(errorHandler);                    // TODOS los errores terminan aquí
```

### 8.2 Separación de responsabilidades

| Capa | Archivo de ejemplo | Responsabilidad |
|---|---|---|
| **Ruta** | `routes/contacto.routes.ts` | Dice qué URL, qué método HTTP, quién puede entrar y qué validaciones aplicar. También lleva la documentación Swagger. **No** consulta la base de datos. |
| **Validator** | `validators/contacto.validator.ts` | Reglas de los datos de entrada. |
| **Controlador** | `controllers/contacto.controller.ts` | La lógica: qué hacer con los datos ya validados. |
| **Modelo** | `models/Contacto.ts` | La forma de la tabla. |
| **Utils** | `utils/notificaciones.ts` | Lógica compartida (correos, cálculos, CRUD genérico). |

### 8.3 Validaciones de entrada

Todas las reglas comunes están en `validators/comunes.ts` y cada módulo solo las combina:

```ts
// backend/src/validators/cotizacion.validator.ts
export const crear = [
  texto('nombre'), correo(), telefono(),
  texto('tipoServicio'), texto('ubicacion', { max: 150 }), texto('descripcion', { max: 1000 }),
];
```

Una regla como `texto()` valida el tipo, quita espacios, revisa que no esté vacía y su largo máximo, con mensajes en español y fáciles de entender:

```ts
// backend/src/validators/comunes.ts
export const texto = (campo: string, { max = 100, requerido = true } = {}) =>
  inicio(campo, requerido)
    .isString().withMessage(`${etiqueta(campo)} debe ser texto`).bail()
    .trim().notEmpty().withMessage(falta(campo)).bail()         // "Falta la ubicación"
    .isLength({ max }).withMessage(`${etiqueta(campo)} no puede superar ${max} caracteres`);
```

Si algo no cumple, el middleware `validar` corta la petición y responde **400** con una lista de errores por campo:

```json
{
  "error": "Datos inválidos",
  "errores": [
    { "campo": "telefono", "ubicacion": "body", "mensaje": "El teléfono debe tener entre 8 y 10 dígitos" },
    { "campo": "ubicacion", "ubicacion": "body", "mensaje": "Falta la ubicación" }
  ]
}
```

Además, el controlador solo usa los campos que **pasaron** la validación (`matchedData`), así que nadie puede colar campos extra (por ejemplo, intentar registrarse con `"rol": "admin"`).

### 8.4 Manejo de errores centralizado

Los controladores no llevan `try/catch`. Si algo sale mal, **lanzan** un `ApiError`:

```ts
// backend/src/utils/ApiError.ts
export default class ApiError extends Error {
  status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.status = status;
  }
}

// en un controlador:
if (!cotizacion) throw new ApiError(404, 'No se encontró la cotización indicada');
```

`asyncHandler` atrapa cualquier error de una función `async` y lo manda a `errorHandler`, que lo convierte siempre en el mismo formato:

| Situación | Código | Ejemplo de respuesta |
|---|---|---|
| Datos inválidos | 400 | `{ "error": "Datos inválidos", "errores": [...] }` |
| Sin sesión / token vencido | 401 | `{ "error": "Tu sesión expiró, inicia sesión de nuevo" }` |
| Sin permiso | 403 | `{ "error": "No tienes permiso para esta acción" }` |
| No existe | 404 | `{ "error": "No se encontró la cotización indicada" }` |
| Conflicto (duplicado, cambio no permitido) | 409 | `{ "error": "No se puede pasar de \"aceptada\" a \"pendiente\"..." }` |
| Archivo muy grande | 413 | `{ "error": "El archivo supera el tamaño máximo de 5 MB" }` |
| Demasiadas peticiones | 429 | `{ "error": "Demasiados intentos. Espera unos minutos..." }` |
| Error inesperado | 500 | `{ "error": "Error interno del servidor" }` (el detalle solo se ve en la consola del servidor) |

### 8.5 CRUD genérico

Muchos módulos (servicios, materiales, clientes, categorías, preguntas...) necesitan las mismas 5 operaciones. En vez de repetirlas, `utils/crudFactory.ts` las genera, con paginación, búsqueda, filtros por fecha y orden incluidos. Cada módulo solo indica lo que lo hace especial:

```ts
// backend/src/controllers/servicio.controller.ts
export default crearCrud(Servicio, {
  nombre: 'Servicio',
  camposBusqueda: ['nombre', 'descripcion'],
  // El precio base es interno: solo lo ve un administrador
  atributos: (req) => (req.user?.rol === 'admin' ? undefined : { exclude: ['precioBase'] }),
  // Guarda qué administrador creó el servicio y la ruta de su imagen
  antesDeCrear: async (req, datos) => ({
    ...datos,
    usuarioId: req.user!.id,
    ...(req.file && { imagen: rutaPublicaImagen(req.file) }),
  }),
  // Al eliminar el servicio, también se borra su imagen del disco
  antesDeEliminar: (_req, registro) => borrarImagen(registro.imagen),
});
```

Todos los listados responden con la misma forma:

```json
{ "total": 23, "pagina": 1, "limite": 10, "datos": [ ... ] }
```

y aceptan `?pagina=2&limite=10&q=yeso&ordenarPor=createdAt&dir=desc&desde=2026-01-01`.

### 8.6 Transacciones

Cuando una operación toca **varias tablas**, todo debe guardarse o **nada**. Para eso se usan transacciones de Sequelize: si cualquier paso falla, se hace *rollback* automático.

Ejemplo real: **cambiar el estado de una cotización**. Si el nuevo estado es "aceptada", además se crea el proyecto, todo en la misma transacción:

```ts
// backend/src/controllers/cotizacion.controller.ts (resumido)
const resultado = await sequelize.transaction(async (t) => {
  // 1. Bloquea la fila para que dos administradores no la cambien a la vez
  const actual = await Cotizacion.findByPk(req.params.id, { transaction: t, lock: t.LOCK.UPDATE });
  if (!actual) throw new ApiError(404, 'No se encontró la cotización indicada');

  // 2. Valida que el cambio esté permitido
  if (!TRANSICIONES[actual.estado].includes(estado)) throw new ApiError(409, 'No se puede pasar de ...');
  if (estado === 'aceptada' && !(Number(actual.total) > 0))
    throw new ApiError(409, 'No se puede aceptar una cotización sin precios...');

  // 3. Actualiza y deja constancia en el historial
  await actual.update({ estado }, { transaction: t });
  await CotizacionHistorial.create({ cotizacionId: actual.id, estadoAnterior: actual.estado,
                                     estadoNuevo: estado, comentario, usuarioId: req.user!.id }, { transaction: t });

  // 4. Si se acepta, nace el proyecto (dentro de la MISMA transacción)
  if (estado === 'aceptada') proyecto = await crearProyecto({ ... }, req.user!.id, '...', t);
});
// Solo después del COMMIT se avisa al cliente por correo (en segundo plano)
```

Operaciones que usan transacción:

| Operación | Tablas que toca |
|---|---|
| `POST /cotizaciones` (pública) | cliente (buscar o crear) + cotización + historial |
| `POST /cotizaciones/con-detalle` (admin) | cliente + cotización + líneas de detalle + totales + historial |
| `PUT /cotizaciones/:id/detalle` | borra y crea líneas + recalcula totales + historial |
| `PATCH /cotizaciones/:id/estado` | cotización + historial (+ proyecto + historial del proyecto si se acepta) |
| `POST /proyectos` y `PUT /proyectos/:id` | proyecto + historial del proyecto |

### 8.7 Subida de archivos (Multer)

| Ruta | Campo | Formatos | ¿Dónde queda? |
|---|---|---|---|
| `POST`/`PUT /servicios` | `imagen` | jpg, png, webp | Pública: `/uploads/imagenes/` |
| `POST`/`PUT /fotos-galeria` | `imagen` | jpg, png, webp | Pública: `/uploads/imagenes/` |
| `POST /testimonios` | `foto` | jpg, png, webp | Pública: `/uploads/testimonios/` |
| `POST /postulaciones` | `cv` | pdf, doc, docx | **Privada**: solo el admin la descarga con token |

Protecciones aplicadas en `middlewares/subida.ts`:

- **Tipo permitido:** se revisa el tipo declarado (MIME) **y** los primeros bytes reales del archivo (su "firma"), así un `.exe` renombrado a `.jpg` se rechaza.
- **Tamaño máximo:** 5 MB por defecto (`MAX_UPLOAD_MB`).
- **Nombre único:** nunca se usa el nombre que manda el usuario:
  ```ts
  filename: (_req, file, cb) =>
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${TIPOS[file.mimetype].ext}`),
  ```
- **Sin archivos huérfanos:** si la petición termina en error (por ejemplo, falló una validación), el archivo recién subido se borra solo.

### 8.8 Correos (Nodemailer)

Los correos se envían **en segundo plano**: la API responde de inmediato y el correo sale después. Si el servidor SMTP falla, se registra en consola, pero la operación del usuario **no** falla:

```ts
// backend/src/utils/correo.ts
export function enviarEnSegundoPlano(opciones: OpcionesCorreo): void {
  void enviarCorreo(opciones).catch((error) => console.error('[correo] Error inesperado:', error));
}
```

Todos usan la misma plantilla HTML (`utils/plantillas.ts`), con título, saludo, tabla de datos y botón. La lista completa está en la [sección 12](#12-correos-automáticos).

### 8.9 Documentación con Swagger

Cada ruta lleva su documentación escrita encima, en comentarios:

```ts
/**
 * @swagger
 * /contacto:
 *   post:
 *     summary: Enviar un mensaje de contacto (público)
 *     tags: [Contacto]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, correo, mensaje]
 */
router.post('/', limitePublico, v.crear, validar, c.crear);
```

En http://localhost:3000/api-docs se pueden probar todas las rutas. Para las protegidas: hacer `POST /auth/login`, copiar el `token`, pulsar **Authorize** y pegarlo.

![Swagger](img/18-swagger.jpg)
*Figura 5. Documentación interactiva de la API.*

El script `npm run docs:check --prefix backend` compara las rutas reales de Express con las documentadas y avisa si falta alguna (actualmente: **80 de 80**).

### 8.10 Datos iniciales (seeds)

`npm run seed` ejecuta en orden los archivos de `backend/src/seeds/`:

| Archivo | Qué crea |
|---|---|
| `01-admin.seed.ts` | Administrador `admin@opvdrywall.com` (contraseña de `ADMIN_PASSWORD`) |
| `02-servicios.seed.ts` | Servicios con imagen |
| `03-categorias.seed.ts` | Categorías de la galería |
| `04-preguntas.seed.ts` | Preguntas frecuentes |
| `05-testimonios.seed.ts` | Testimonios aprobados de ejemplo |
| `06-materiales.seed.ts` | Materiales con precio |
| `07-fotos-galeria.seed.ts` | 13 fotos de la galería |

Todos son **idempotentes**: si el dato ya existe, no lo duplican.

---

## 9. La app React (frontend) por dentro

### 9.1 Organización

| Carpeta | Contenido |
|---|---|
| `paginas/publicas/` | Inicio, Servicios, Galería, Testimonios, Cotizar, Consultar proyecto, FAQ, Postular, Contacto, Términos, Privacidad |
| `paginas/cuenta/` | Login, Registro, Olvidé mi contraseña, Restablecer, Mi cuenta, Mis cotizaciones |
| `paginas/admin/` | Panel, Cotizaciones (lista, nueva, detalle), Proyectos, Clientes, Servicios, Materiales, Galería, Categorías, Testimonios, Preguntas, Postulaciones, Contactos, Usuarios |
| `componentes/` | `Layout`, `RutaProtegida`, `Tabla`, `Paginacion`, `Mensajes`, `Cargando`, `BotonEnviar`, `Etiqueta`, `EditorLineas`, `CambiarEstadoCotizacion`... |
| `hooks/` | `usarSesion` y `usarLista` |
| `servicios/` | `cliente.ts` (Axios), `sesion.ts`, `errores.ts`, `admin.ts`, `archivos.ts` |
| `tipos/` | Interfaces compartidas (`UsuarioSesion`, `Cotizacion`, `RespuestaLista`...) |
| `utils/` | `formato.ts` (fechas, nombres de estados), `imagen.ts` |

### 9.2 Rutas

Las rutas están en `App.tsx`. Se usa `HashRouter` (las direcciones llevan `#/`), que funciona en GitHub Pages sin configurar nada en el servidor:

```tsx
// frontend/src/App.tsx (resumido)
<HashRouter>
  <Routes>
    <Route element={<Layout />}>                         {/* menú y pie comunes */}
      <Route index element={<PublicasInicio />} />
      <Route path="cotizar" element={<PublicasCotizar />} />
      <Route path="consulta" element={<PublicasConsultaProyecto />} />
      <Route path="login" element={<CuentaLogin />} />
      ...
      <Route element={<RutaProtegida rol="cliente" />}>   {/* solo clientes */}
        <Route path="cuenta" element={<CuentaMiCuenta />} />
        <Route path="cuenta/cotizaciones" element={<CuentaMisCotizaciones />} />
      </Route>
      <Route element={<RutaProtegida rol="admin" />}>     {/* solo administradores */}
        <Route path="admin" element={<AdminPanel />} />
        <Route path="admin/cotizaciones/:id" element={<AdminCotizacionDetalle />} />
        ...
      </Route>
      <Route path="*" element={<NoEncontrada />} />
    </Route>
  </Routes>
</HashRouter>
```

### 9.3 Comunicación con la API

`servicios/cliente.ts` crea una instancia de Axios con dos *interceptores*:

```ts
// frontend/src/servicios/cliente.ts
export const api = axios.create({ baseURL: API_URL });   // VITE_API_URL o http://localhost:3000/api

// 1. Antes de cada petición: agrega el token si hay sesión
api.interceptors.request.use((config) => {
  const token = obtenerToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

// 2. Después de cada respuesta: si la API dice 401 (token vencido), cierra la sesión y va al login
api.interceptors.response.use((r) => r, (error) => {
  if (error.response?.status === 401 && obtenerToken() && !error.config?.url?.includes('/auth/login')) {
    cerrarSesion();
    window.location.hash = '#/login';
  }
  return Promise.reject(error);
});
```

Así, ninguna pantalla tiene que preocuparse por el token: solo llama `api.get(...)` o `api.post(...)`.

### 9.4 Manejo de la sesión

Todo lo relacionado con la sesión vive en **un solo archivo**, `servicios/sesion.ts`:

```ts
// frontend/src/servicios/sesion.ts (resumido)
export function guardarSesion(token: string, usuario: UsuarioSesion, recordar: boolean): void {
  cerrarSesion(false);
  const almacen = recordar ? localStorage : sessionStorage;   // ¿"Mantener la sesión iniciada"?
  almacen.setItem('token', token);
  almacen.setItem('usuario', JSON.stringify(usuario));
  avisar();                                                    // notifica a los componentes
}
export function obtenerToken(): string | null { ... }
export function obtenerUsuario(): UsuarioSesion | null { ... }
export function cerrarSesion(): void { ... }                  // borra de los dos almacenes
```

- Sin marcar "Mantener la sesión iniciada": la sesión dura lo que la pestaña (`sessionStorage`).
- Marcándolo: se conserva aunque se cierre el navegador (`localStorage`), hasta que el token venza (8 horas por defecto) o se cierre sesión.

El hook `usarSesion` permite que cualquier componente (por ejemplo, el menú) sepa quién está conectado y se actualice solo al entrar o salir, incluso desde otra pestaña:

```ts
// frontend/src/hooks/usarSesion.ts
export function usarSesion(): UsuarioSesion | null {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(obtenerUsuario);
  useEffect(() => escucharSesion(() => setUsuario(obtenerUsuario())), []);
  return usuario;
}
```

![Login](img/07-login.jpg)
*Figura 6. Pantalla de inicio de sesión con la opción "Mantener la sesión iniciada".*

### 9.5 Estados de carga, éxito y error

Toda pantalla que pide datos maneja tres estados: **cargando**, **listo** o **error**. El hook `usarLista` lo resuelve para los listados:

```ts
// frontend/src/hooks/usarLista.ts (uso)
const { datos: fotos, cargando, error } = usarLista<Foto>('/fotos-galeria', { limite: 50 });

if (cargando) return <Cargando />;            // "Cargando…"
if (error) return <Mensajes error={error} />; // mensaje claro en español
```

Los mensajes de error se generan en un solo lugar (`servicios/errores.ts`):

| Situación | Mensaje mostrado |
|---|---|
| La API no responde | "No se pudo conectar con el servidor. Revisa tu conexión..." |
| 401 | "Tu sesión no es válida o expiró. Inicia sesión de nuevo." |
| 400 con errores por campo | Se muestran los mensajes de cada campo que manda la API |
| Otros | El mensaje `error` de la API o uno de respaldo |

### 9.6 Formularios

Todos los formularios siguen el mismo patrón:

1. **Controlados:** cada campo está atado a un estado de React (`value` + `onChange`).
2. **Validación previa en el cliente:** antes de llamar a la API se revisan los campos (obligatorios, formato de correo, teléfono de 8 a 10 dígitos, contraseñas iguales...). Los mensajes del navegador también salen en español.
3. **Botón con estado de carga:** el componente `BotonEnviar` se desactiva y cambia de texto mientras espera, para evitar dobles envíos.
4. **Retroalimentación clara:** mensaje verde al terminar bien, rojo con el motivo si falla.

```tsx
// frontend/src/componentes/BotonEnviar.tsx
export default function BotonEnviar({ cargando, textoCargando = 'Guardando…', disabled, children, ...resto }: Props) {
  return (
    <button type="submit" disabled={cargando || disabled} aria-busy={cargando} {...resto}>
      {cargando ? textoCargando : children}
    </button>
  );
}

// uso en una pantalla:
<BotonEnviar cargando={enviando} textoCargando="Enviando…">Enviar</BotonEnviar>
```

![Registro con validaciones](img/06-registro.jpg)
*Figura 7. Formulario de registro.*

### 9.7 Diseño adaptable (responsive)

La app y el sitio se adaptan a celulares: el menú se convierte en un botón "Menú" y las tarjetas se apilan en una columna.

| Menú en celular | Galería en celular |
|---|---|
| ![Menú móvil](img/20-movil-menu.jpg) | ![Galería móvil](img/19-movil-galeria.jpg) |

---

## 10. El sitio público (Handlebars)

El sitio público son páginas HTML en `index.html` y `html/`. La cabecera y el pie se escriben **una sola vez** en `partials/` y se insertan en cada página:

```html
<!-- html/galeria.html -->
{{> header}}
<main> ... contenido de la página ... </main>
{{> footer}}
```

`vite.config.ts` registra cada página como entrada y le pasa datos comunes (por ejemplo, el año actual para el pie: `{{anio}}`).

Su formulario de cotización (`html/formRegistro.html` + `javascript/javascript.ts`) valida los campos y los envía a la misma API (`POST /api/cotizaciones`) con `fetch`. Los demás formularios (contacto, testimonios, postular) están en la app React. El menú también enlaza a la app React ("Consultar proyecto" y "Mi cuenta"). En desarrollo, un pequeño plugin redirige `/app/...` a `localhost:5174`, para que esos enlaces funcionen igual que en producción.

---

## 11. Flujos de trabajo paso a paso

Esta sección explica, desde el punto de vista de cada persona, cómo se usa el sistema y qué pasa por dentro.

### 11.1 Flujo principal: de la cotización al proyecto

Este es el corazón del negocio:

![Flujo completo](img/d5-flujo-cotizacion.png)
*Figura 8. Quién hace qué, desde la solicitud hasta el seguimiento del proyecto.*

Y estos son los estados por los que pasa una cotización:

![Estados](img/d4-estados.png)
*Figura 9. Estados permitidos de una cotización y etapas del proyecto.*

| Desde | Puede pasar a |
|---|---|
| Pendiente | En revisión, Enviada, Rechazada |
| En revisión | Enviada, Rechazada |
| Enviada | Aceptada, Rechazada |
| Aceptada | — (estado final) |
| Rechazada | Pendiente (reabrir) |

La API valida estas reglas: si alguien intenta un cambio no permitido, responde **409** explicando qué cambios sí puede hacer.

#### Paso 1. El cliente pide la cotización

En **Cotizar** (`#/cotizar`), el cliente escribe sus datos, el servicio que necesita, la ubicación y una descripción. Si tiene sesión iniciada, el nombre y el correo ya aparecen escritos. Si llega desde la página de Servicios ("Solicitar cotización →"), el servicio ya viene elegido.

![Formulario de cotización](img/04-cotizar.jpg)
*Figura 10. Formulario de solicitud de cotización.*

**Por dentro:** `POST /api/cotizaciones` → se valida → en una transacción se busca o crea la ficha del **cliente**, se guarda la **cotización** en estado `pendiente` y su primera fila del **historial** → el cliente recibe un correo de confirmación y el equipo un aviso.

#### Paso 2. El administrador la revisa y le pone precios

En **Admin → Cotizaciones** aparecen todas, con buscador y filtro por estado. Desde la misma lista se puede cambiar el estado o ir a **"Agregar precios"**.

![Lista de cotizaciones](img/12-admin-cotizaciones.jpg)
*Figura 11. Lista de cotizaciones en el panel.*

En el **detalle** se agregan líneas: servicios o materiales del catálogo (con su precio) o líneas manuales (por ejemplo, "Transporte"). La API calcula el **subtotal**, el **ISV del 15 %** y el **total**.

![Detalle de cotización](img/13-admin-cotizacion-detalle.jpg)
*Figura 12. Detalle de una cotización: líneas, totales e historial de cambios.*

El administrador también puede crear una cotización completa desde cero (por ejemplo, para un cliente que llamó por teléfono) en **"+ Nueva cotización"**:

![Nueva cotización](img/14-admin-cotizacion-nueva.jpg)
*Figura 13. Nueva cotización con cliente y líneas de detalle en un solo paso.*

#### Paso 3. Se envía y se acepta

El administrador la pasa a **Enviada** (el cliente recibe un correo) y, cuando el cliente la acepta, a **Aceptada**. Antes de cambiar el estado, la app pide confirmación y permite escribir un comentario para el cliente.

> Una cotización **sin precios** (total L 0.00) no se puede aceptar: la API lo impide y explica que primero hay que agregar las líneas.

#### Paso 4. Nace el proyecto

Al aceptar, en la misma transacción se crea el **proyecto** con su código `OPV-AAAA-NNNN` en la etapa "Cotización aceptada", y el cliente recibe **un solo correo** con la noticia y su código:

![Correo de proyecto](img/21-correo-proyecto.jpg)
*Figura 14. Correo que recibe el cliente al aceptarse su cotización.*

#### Paso 5. El administrador actualiza el avance

En **Admin → Proyectos** se cambia la etapa (En ejecución, Finalizado) y se puede escribir un **comentario para el cliente** (lo verá en su consulta) y **notas internas** (solo las ve el equipo). Cada cambio de etapa genera un correo al cliente.

![Proyectos](img/15-admin-proyectos.jpg)
*Figura 15. Gestión de proyectos.*

También se puede crear un proyecto a mano eligiendo una cotización de la lista. Si esa cotización ya tiene proyecto, la API responde 409 indicando el código existente.

#### Paso 6. El cliente consulta el avance

En **Consultar proyecto** (`#/consulta`), el cliente escribe su correo y el código. Si llega desde el botón del correo o desde "Mis cotizaciones", los datos ya vienen escritos y el resultado aparece solo. Ve la etapa actual, una barra de progreso y la línea de tiempo con los comentarios del equipo:

![Consulta de proyecto](img/08-consulta.jpg)
*Figura 16. Consulta del avance de un proyecto.*

> **Privacidad:** si el código o el correo no coinciden, la respuesta es siempre la misma ("Proyecto no encontrado"), para no revelar cuál de los dos datos falló.

### 11.2 Registro, inicio de sesión y recuperación de contraseña

![Autenticación](img/d6-autenticacion.png)
*Figura 17. Cómo se inicia sesión y cómo se usa el token en cada petición.*

**Registro** (`#/registro`):
1. La persona escribe nombre, correo y contraseña (mínimo 6 caracteres) dos veces.
2. La app valida antes de enviar (contraseñas iguales, formato de correo).
3. `POST /api/auth/registro` crea el usuario **siempre con rol cliente** (nadie puede registrarse como admin) y envía un correo de bienvenida.
4. La app lleva al login con el aviso "¡Tu cuenta se creó correctamente!" y el correo ya escrito.

**Inicio de sesión** (`#/login`):
1. `POST /api/auth/login` compara la contraseña con su hash (bcrypt).
2. Si es correcta, la API devuelve un **token JWT** (válido 8 horas) y los datos del usuario.
3. La app guarda la sesión y lleva al panel (admin) o a "Mi cuenta" (cliente); si la persona venía de una pantalla protegida, vuelve a ella.

**Olvidé mi contraseña** (`#/olvide-password`):
1. La persona escribe su correo. La respuesta es **siempre la misma**, exista o no la cuenta (así nadie puede averiguar qué correos están registrados).
2. Si existe, le llega un correo con un enlace a `#/restablecer?token=...`.
3. El enlace **vence en 30 minutos** y **sirve una sola vez**: el token se firma con el hash actual de la contraseña, así que al cambiarla deja de funcionar.

### 11.3 Área del cliente

En **Mis cotizaciones** el cliente ve todas sus solicitudes con su estado, fecha y montos. Si una ya tiene proyecto, aparece su código con el enlace **"Ver el avance"**.

![Mis cotizaciones](img/09-mis-cotizaciones.jpg)
*Figura 18. Cotizaciones del cliente con enlace a su proyecto.*

En **Mi cuenta** ve sus datos y puede cambiar su contraseña (se le pide la actual y recibe un correo de aviso del cambio).

![Mi cuenta](img/10-mi-cuenta.jpg)
*Figura 18b. Datos de la cuenta y cambio de contraseña.*

### 11.4 Testimonios (con moderación)

1. Un visitante deja su opinión en **Testimonios** (con calificación de 1 a 5 y foto opcional).
2. El testimonio nace **pendiente**: no se publica todavía. El administrador recibe un aviso por correo.
3. En **Admin → Testimonios**, el administrador lo **aprueba** o lo **rechaza**.
4. Solo los aprobados aparecen en el sitio.

![Moderación de testimonios](img/16-admin-testimonios.jpg)
*Figura 19. Moderación de testimonios.*

### 11.5 Postulaciones de empleo

1. En **Trabaja con nosotros**, la persona llena sus datos y adjunta su CV (PDF o Word, máx. 5 MB).
2. Recibe un correo de confirmación; el equipo recibe un aviso.
3. En **Admin → Postulaciones**, el administrador descarga el CV (el archivo **no es público**: solo se descarga con sesión de administrador) y cambia el estado: *Nueva → Revisada → Aceptada / Rechazada*. Cada cambio avisa al postulante.

### 11.6 Mensajes de contacto

1. Un visitante escribe en **Contacto**.
2. Recibe un acuse de recibo y el equipo un aviso.
3. En **Admin → Contactos** se leen los mensajes y se marcan como leídos. El panel muestra cuántos quedan sin leer.

### 11.7 Gestión del contenido del sitio

El administrador mantiene el contenido sin tocar código:

| Pantalla | Qué permite |
|---|---|
| **Servicios** | Crear, editar y eliminar servicios con imagen y precio base. Los activos aparecen en la página pública de Servicios, cada uno con su botón "Solicitar cotización". |
| **Materiales** | Catálogo de materiales con unidad y precio, para armar cotizaciones. |
| **Galería** y **Categorías** | Subir fotos de trabajos y organizarlas por categoría. En la app pública se filtran por categoría. |
| **Preguntas** | Preguntas frecuentes y su orden de aparición. |
| **Usuarios** | Crear administradores u otras cuentas. Un administrador no puede eliminarse a sí mismo. |

![Servicios públicos](img/03-servicios.jpg)
*Figura 19b. Los servicios activos en la app, cada uno con su enlace para cotizar.*

| Galería pública | Galería en el panel |
|---|---|
| ![Galería pública](img/05-galeria.jpg) | ![Galería admin](img/17-admin-galeria.jpg) |

### 11.8 Panel de estadísticas

La primera pantalla del administrador resume el estado del negocio: cotizaciones por estado, proyectos, postulaciones, mensajes sin leer, testimonios pendientes, cotizaciones por mes y servicios más pedidos (`GET /api/reportes/...`).

![Panel](img/11-admin-panel.jpg)
*Figura 20. Panel de administración.*

---

## 12. Correos automáticos

| Evento | Destinatario | Asunto |
|---|---|---|
| Registro | Nuevo usuario | Bienvenido a OPV Drywall |
| Olvidé mi contraseña | Usuario | Recupera tu contraseña de OPV Drywall |
| Contraseña cambiada | Usuario | Tu contraseña de OPV Drywall fue cambiada |
| Nueva cotización | Cliente | Recibimos tu solicitud de cotización #N |
| Nueva cotización | Equipo (`CORREO_ADMIN`) | Nueva cotización #N: servicio (nombre) |
| Cambio de estado de cotización | Cliente | Tu cotización #N fue actualizada |
| Cotización aceptada / proyecto creado | Cliente | Tu proyecto OPV-AAAA-NNNN - OPV Drywall |
| Cambio de etapa del proyecto | Cliente | Tu proyecto OPV-AAAA-NNNN fue actualizado |
| Mensaje de contacto | Remitente | Recibimos tu mensaje - OPV Drywall |
| Mensaje de contacto | Equipo | Mensaje de contacto de (nombre) |
| Nuevo testimonio | Equipo | Testimonio #N pendiente de aprobación |
| Nueva postulación | Postulante | Recibimos tu postulación - OPV Drywall |
| Nueva postulación | Equipo | Nueva postulación #N: (nombre) |
| Cambio de estado de postulación | Postulante | Novedades de tu postulación - OPV Drywall |

Los enlaces de los correos usan `APP_URL` (app React) y `FRONTEND_URL` (sitio público). En producción deben apuntar a las direcciones publicadas.

---

## 13. Referencia de la API

Base: `http://localhost:3000/api`. 🔒 = necesita token. **Admin** = solo administradores.

### Autenticación

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/auth/registro` | Público | Crear cuenta de cliente |
| POST | `/auth/login` | Público | Iniciar sesión (devuelve el token) |
| GET | `/auth/me` | 🔒 | Datos del usuario conectado |
| PUT | `/auth/password` | 🔒 | Cambiar mi contraseña |
| POST | `/auth/olvide-password` | Público | Pedir enlace de recuperación |
| POST | `/auth/restablecer-password` | Público | Guardar contraseña nueva con el token del correo |

### Cotizaciones

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/cotizaciones` | Público | Solicitar cotización (si hay token, se asocia al usuario) |
| GET | `/cotizaciones/mias` | 🔒 Cliente | Mis cotizaciones (con su proyecto) |
| GET | `/cotizaciones` | 🔒 Admin | Listar (filtros: `estado`, `q`, fechas, orden) |
| POST | `/cotizaciones/con-detalle` | 🔒 Admin | Crear con cliente y líneas (transacción) |
| GET | `/cotizaciones/:id` | 🔒 Admin | Ver una (con cliente, detalle y proyecto) |
| PUT | `/cotizaciones/:id` | 🔒 Admin | Editar datos |
| PUT | `/cotizaciones/:id/detalle` | 🔒 Admin | Reemplazar las líneas y recalcular totales |
| PATCH | `/cotizaciones/:id/estado` | 🔒 Admin | Cambiar estado (crea el proyecto al aceptar) |
| GET | `/cotizaciones/:id/historial` | 🔒 Admin | Historial de cambios |
| DELETE | `/cotizaciones/:id` | 🔒 Admin | Eliminar |

### Proyectos

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/proyectos/consulta` | Público | Consultar con correo + código |
| GET / POST | `/proyectos` | 🔒 Admin | Listar / crear |
| GET / PUT / DELETE | `/proyectos/:id` | 🔒 Admin | Ver / actualizar etapa y comentario / eliminar |
| GET | `/proyectos/:id/historial` | 🔒 Admin | Historial completo |

### Contenido y catálogos

| Recurso | Lectura | Escritura |
|---|---|---|
| `/servicios` | Público (sin precio base) | 🔒 Admin (con `imagen`) |
| `/materiales` | 🔒 Admin | 🔒 Admin |
| `/categorias-galeria` | Público (solo activas) | 🔒 Admin |
| `/fotos-galeria` | Público (solo activas, `?categoriaId=`) | 🔒 Admin (con `imagen`) |
| `/preguntas-frecuentes` | Público (solo activas) | 🔒 Admin |
| `/testimonios` | Público (solo aprobados) | Crear: público · Editar, `PATCH /:id/estado`, eliminar: 🔒 Admin |
| `/clientes` | 🔒 Admin | 🔒 Admin |
| `/usuarios` | 🔒 Admin | 🔒 Admin |

### Formularios públicos

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/contacto` | Enviar mensaje (admin: listar, marcar leído, eliminar) |
| POST | `/postulaciones` | Enviar postulación con `cv` (admin: listar, `GET /:id/cv`, `PATCH /:id/estado`) |

### Reportes y sistema

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/reportes/resumen` | 🔒 Admin | Conteos generales |
| GET | `/reportes/cotizaciones-por-mes?meses=6` | 🔒 Admin | Cotizaciones por mes |
| GET | `/reportes/cotizaciones-por-servicio` | 🔒 Admin | Servicios más pedidos |
| GET | `/salud` | Público | Comprobar que la API funciona |

### Ejemplo con `curl`

```bash
# 1. Iniciar sesión y guardar el token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"admin@opvdrywall.com","password":"TU_ADMIN_PASSWORD"}' | jq -r .token)

# 2. Cambiar el estado de la cotización 3 a "enviada"
curl -X PATCH http://localhost:3000/api/cotizaciones/3/estado \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"estado":"enviada","comentario":"Te enviamos el precio por correo"}'
```

---

## 14. Seguridad

| Riesgo | Cómo se protege |
|---|---|
| Robo de contraseñas | Se guardan cifradas con **bcrypt**; nunca se devuelven en las respuestas. |
| Suplantación de sesión | Tokens **JWT firmados** (HS256) con vencimiento; se rechaza cualquier otro algoritmo. El token solo lleva `id` y `rol`, nunca datos personales. |
| Un admin pierde su rol | En cada petición se consulta el rol **actual** en la base de datos, no el que dice el token. |
| Acceso a rutas ajenas | `auth` (401) y `permitirRoles` (403) en cada ruta privada. |
| Datos maliciosos o incompletos | express-validator en todas las entradas; solo se guardan los campos validados. |
| Inyección SQL | Sequelize usa consultas parametrizadas. El orden de los listados solo acepta columnas de una lista permitida. |
| Archivos peligrosos | Se revisa el tipo **real** del archivo, tamaño máximo, nombre aleatorio; los CV no son públicos. |
| Abuso de formularios / fuerza bruta | Límite de peticiones por IP: 20 intentos de login cada 15 min y 30 envíos de formularios públicos cada 15 min. |
| Averiguar qué correos tienen cuenta | "Olvidé mi contraseña" y la consulta de proyectos responden igual exista o no el dato. |
| Llamadas desde otros sitios | CORS: solo los orígenes de `CORS_ORIGINS` pueden usar la API desde el navegador. |
| Credenciales en el repositorio | Todo secreto vive en `.env` (ignorado por Git). Solo se sube `.env.example`. |

---

## 15. Publicación (despliegue)

### 15.1 Sitio y app React → GitHub Pages

Cada vez que se sube un cambio a la rama principal, el flujo `.github/workflows/deploy.yml`:

1. Revisa que exista la variable `API_ORIGEN` (si falta, muestra una advertencia).
2. Compila el sitio público (`npm run build`).
3. Compila la app React (`npm run build --prefix frontend`).
4. Copia la app dentro del sitio, en `/app/`.
5. Publica todo en GitHub Pages.

| Dirección publicada | Contenido |
|---|---|
| `https://danzela1.github.io/PW2OpvDrywall/` | Sitio público |
| `https://danzela1.github.io/PW2OpvDrywall/app/` | App React |

### 15.2 API → hosting de Node.js

GitHub Pages solo sirve archivos estáticos, así que la API se publica aparte (Render, Railway u otro servicio con Node.js y MySQL). Pasos detallados en [`PUBLICAR_API.md`](PUBLICAR_API.md). En resumen:

1. Crear la base de datos MySQL en el hosting.
2. Configurar las variables de entorno (las mismas de `.env`), con:
   - `CORS_ORIGINS=https://danzela1.github.io`
   - `FRONTEND_URL=https://danzela1.github.io/PW2OpvDrywall`
   - `APP_URL=https://danzela1.github.io/PW2OpvDrywall/app`
   - `TRUST_PROXY=1`
3. Comando de compilación: `npm install && npm run build`; de inicio: `npm start`.
4. Ejecutar una vez `npm run seed:prod`.
5. En GitHub (Settings → Secrets and variables → Actions → Variables) crear `API_ORIGEN` con la dirección de la API **sin** `/api` al final, y volver a ejecutar el flujo de publicación.

---

## 16. Verificación y pruebas

### 16.1 Comprobaciones automáticas

```bash
npm run typecheck:all                  # tipos de las tres partes
npm run build:all                      # compila las tres partes
npm run docs:check --prefix backend    # todas las rutas documentadas en Swagger
```

### 16.2 Casos de prueba manuales

En [`CASOS_DE_PRUEBA.md`](CASOS_DE_PRUEBA.md) hay una plantilla con los casos principales para marcar OK / FALLA. Los más importantes:

| # | Caso | Resultado esperado |
|---|---|---|
| 1 | Pedir cotización sin datos | Mensajes por campo, no se envía nada |
| 2 | Pedir cotización completa | Mensaje de éxito; aparece en Admin → Cotizaciones como "Pendiente" |
| 3 | Aceptar cotización sin precios | Bloqueado con explicación (409) |
| 4 | Agregar líneas y aceptar | Se crea el proyecto `OPV-AAAA-NNNN` y aparece en Proyectos |
| 5 | Consultar proyecto con correo + código | Se ve la etapa y la línea de tiempo |
| 6 | Abrir `#/admin` sin sesión | Lleva al login y, al entrar, vuelve al panel |
| 7 | Cliente intenta abrir `#/admin` | Lo lleva a su cuenta |
| 8 | Recuperar contraseña y usar el enlace dos veces | La segunda vez el enlace ya no sirve |
| 9 | Subir un archivo que no es imagen como foto | Rechazado con mensaje claro |
| 10 | Iniciar sesión con "Mantener la sesión iniciada" y abrir otra pestaña | Sigue con la sesión abierta |

---

## 17. Solución de problemas

| Problema | Causa probable | Solución |
|---|---|---|
| `npm start` dice que un puerto está ocupado | Otro programa usa 5173, 5174 o 3000 | Cerrar ese programa y volver a ejecutar |
| La API no arranca: error de conexión a MySQL | MySQL apagado o credenciales incorrectas | Encender MySQL (XAMPP) y revisar `DB_USER` / `DB_PASSWORD` en `backend/.env` |
| `npm run seed` se detiene | Falta `ADMIN_PASSWORD` o tiene menos de 12 caracteres | Definirla en `backend/.env` |
| Los formularios dicen "No se pudo conectar con el servidor" | La API no está corriendo o `VITE_API_URL` apunta mal | Arrancar la API; revisar `frontend/.env` |
| Error de CORS en la consola del navegador | El origen no está en `CORS_ORIGINS` | Agregarlo en `backend/.env` y reiniciar la API |
| No llegan los correos | Falta configurar SMTP | Completar `SMTP_*` (en Gmail, usar una contraseña de aplicación). La consola de la API muestra `[correo] ...` |
| El enlace del correo de recuperación no abre la app | `APP_URL` mal configurada | Ponerla con la dirección de la app React |
| No se ven las imágenes de servicios o galería | No se ejecutó el seed o falta la carpeta `uploads/` | Ejecutar `npm run seed --prefix backend` |
| "Tu sesión expiró" | El token venció (8 h) | Iniciar sesión de nuevo |
| "Demasiados intentos" | Límite de peticiones por IP | Esperar 15 minutos (en desarrollo se puede subir `RATE_LIMIT_*_MAX`) |

---

## 18. Glosario

| Término | Significado |
|---|---|
| **API REST** | Servidor que recibe peticiones HTTP (GET, POST, PUT, PATCH, DELETE) y responde con datos en JSON. |
| **Endpoint / ruta** | Una dirección concreta de la API, por ejemplo `POST /api/contacto`. |
| **JWT** | *JSON Web Token*: credencial firmada que la app envía en cada petición para demostrar quién es. |
| **Middleware** | Función que se ejecuta antes del controlador (validar, autenticar, registrar...). |
| **ORM (Sequelize)** | Herramienta que permite trabajar con la base de datos usando objetos en vez de SQL. |
| **Modelo** | Definición de una tabla en el código. |
| **Transacción** | Grupo de operaciones que se guardan todas juntas o ninguna. |
| **Rollback** | Deshacer todos los cambios de una transacción que falló. |
| **Hash (bcrypt)** | Transformación irreversible de la contraseña: se puede comprobar, pero no recuperar. |
| **CORS** | Regla del navegador que decide qué sitios pueden llamar a la API. |
| **Seed** | Script que carga datos iniciales en la base. |
| **Componente** | Pieza reutilizable de la interfaz en React. |
| **Hook** | Función de React (`usar...`) que agrega estado o comportamiento a un componente. |
| **Interceptor** | Función de Axios que se ejecuta en todas las peticiones o respuestas. |
| **HashRouter** | Tipo de navegación de React con `#/` en la dirección; funciona en cualquier hosting. |
| **Handlebars** | Sistema de plantillas para armar páginas HTML con partes reutilizables. |
| **Swagger / OpenAPI** | Estándar para documentar una API de forma interactiva. |
| **ISV** | Impuesto sobre ventas de Honduras (15 %). |

---

*Documentación del proyecto OPV Drywall. Las capturas fueron tomadas del sistema funcionando con datos de ejemplo.*
