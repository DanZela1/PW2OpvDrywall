# Frontend React (TypeScript)

Aplicación React (Vite + React Router + Axios) conectada a la API: páginas públicas (cotizar, servicios, galería,
testimonios, preguntas frecuentes, postular, contacto, consultar proyecto, términos y privacidad), cuenta de cliente
(registro, inicio de sesión, recuperar contraseña, mi cuenta, mis cotizaciones) y panel de administración. Reutiliza los
estilos (`styles/`) y las imágenes (`assets/`) del sitio estático de la raíz. En GitHub Pages se publica en `/app/`.

```bash
npm install        # desde la raíz instala también esta carpeta
npm run dev        # solo el front -> http://localhost:5174
npm start          # (raíz) sitio :5173 + API :3000 + app React :5174
```

Estructura de `src/` (TypeScript estricto, sin `any`):

| Carpeta | Contenido |
| --- | --- |
| `paginas/` | Una pantalla por archivo: `publicas/`, `cuenta/` (cliente) y `admin/`. |
| `componentes/` | Piezas reutilizables: `Layout` (menú y pie), `RutaProtegida`, `Tabla`, `Paginacion`, `Mensajes`, `Cargando`, `BotonEnviar`, `Etiqueta`, `EditorLineas`, `CambiarEstadoCotizacion`… |
| `hooks/` | `usarSesion` (usuario conectado, se actualiza al entrar o salir) y `usarLista` (pide un listado con estado de carga y de error). |
| `servicios/` | Comunicación con la API: `cliente.ts` (Axios con `VITE_API_URL` y el token JWT), `sesion.ts` (guardar, leer y cerrar la sesión), `errores.ts` (mensaje de error para mostrar), `admin.ts`, `archivos.ts`. |
| `tipos/` | Interfaces compartidas (`UsuarioSesion`, `Cotizacion`, `RespuestaLista`…) y constantes de estados. |
| `utils/` | Formato de fechas, dinero y nombres de estados; URL de imágenes. |

- Sesión: al iniciar sesión se puede marcar «Mantener la sesión iniciada en este equipo» (se guarda en `localStorage`); si no, dura lo que la pestaña (`sessionStorage`). Si el token vence, la API responde 401 y la app vuelve al login.
- `src/utils/formato.ts` — formato único de fechas y nombres legibles de los estados (`en_revision` → "En revisión").
- Usa `HashRouter` (`/#/servicios`), que funciona en GitHub Pages sin configuración. En desarrollo hay que agregar `http://localhost:5174` a `CORS_ORIGINS` de `backend/.env`.
