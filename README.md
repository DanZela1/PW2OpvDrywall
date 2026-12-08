# OPV Drywall

Sitio web y API para OPV Drywall. El repositorio contiene el sitio público en la raíz, una API REST en `backend/` y una aplicación React en `frontend/`.

> 📘 **Documentación completa** (arquitectura, base de datos, flujos de trabajo, capturas y código): [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md) · versión PDF: [`docs/DOCUMENTACION.pdf`](docs/DOCUMENTACION.pdf)

> 🚀 **Publicar todo en Heroku** (sitio, app React y API en una sola dirección): [`docs/PUBLICAR_HEROKU.md`](docs/PUBLICAR_HEROKU.md)

## Cómo se publica

El flujo de GitHub Pages (`.github/workflows/deploy.yml`) compila **las dos** partes del front y las publica juntas:

| Dirección | Qué es |
|---|---|
| `https://danzela1.github.io/PW2OpvDrywall/` | Sitio público (Handlebars + LESS): información, galería, testimonios y formulario de cotización |
| `https://danzela1.github.io/PW2OpvDrywall/app/` | App React: cuentas de cliente, consulta de proyectos, recuperar contraseña y panel de administración |

El menú del sitio público enlaza a la app ("Consultar proyecto" y "Mi cuenta"). Ambas partes necesitan la API publicada:
crea la variable `API_ORIGEN` en GitHub (Settings → Secrets and variables → Actions → Variables) con la dirección de la API
sin `/api` al final. Si falta, el workflow muestra una advertencia y los formularios no podrán enviar datos. Pasos completos en [`docs/PUBLICAR_API.md`](docs/PUBLICAR_API.md).

## Requisitos

- Node.js 22 o superior.
- MySQL 8 o MariaDB para la API.

## Desarrollo local

Desde la raíz:

```bash
npm install
npm start
```

El comando inicia el sitio raíz en `http://localhost:5173`, la API en `http://localhost:3000` y React en `http://localhost:5174` (los enlaces `/app/...` del sitio raíz redirigen solos a React en desarrollo). En `backend/.env` configura la base de datos, `JWT_SECRET`, `ADMIN_PASSWORD` y, para correo, las credenciales SMTP. En `frontend/.env` configura `VITE_API_URL` para apuntar a la API.

La primera vez carga los datos iniciales (administrador, servicios con imagen, fotos de galería, preguntas, testimonios y materiales):

```bash
npm run seed --prefix backend
```

El administrador es `admin@opvdrywall.com` con la contraseña que pongas en `ADMIN_PASSWORD` (mínimo 12 caracteres).

Para iniciar cada aplicación por separado, consulta [`docs/EJECUTAR.md`](docs/EJECUTAR.md), el [README del backend](backend/README.md) y el [README de React](frontend/README.md).

## Estructura

- `html/`, `partials/`, `styles/`, `javascript/`, `assets/`: sitio público (Handlebars, LESS y Vite). React reutiliza `styles/` y `assets/`.
- `backend/`: API REST con Express, TypeScript, Sequelize y MySQL.
- `frontend/`: aplicación React con TypeScript y Vite.
- `docs/`: documentación completa (`DOCUMENTACION.md` y `.pdf`, con imágenes en `docs/img/`), carta de aceptación y documentación del equipo.

## Verificaciones

- Sitio raíz: `npm run build`
- Backend: `npm run typecheck --prefix backend` y `npm run docs:check --prefix backend`
- React: `npm run build --prefix frontend`

No publiques archivos `.env` ni contraseñas reales en el repositorio.
