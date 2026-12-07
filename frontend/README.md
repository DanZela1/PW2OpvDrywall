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

- `src/paginas/` — una pantalla por archivo (`publicas/`, `cuenta/`, `admin/`).
- `src/api/` — `cliente.ts` (Axios con `VITE_API_URL`, por defecto `http://localhost:3000/api`, y el token de sesión), `errores.ts` (mensaje de error para mostrar), `usarLista.ts`, `archivos.ts`.
- `src/componentes/` — `Layout` (menú, sesión y pie), `RutaProtegida` (pantallas de cliente y de admin) y piezas reutilizables (tablas, mensajes, etiquetas de estado, editor de líneas de cotización…).
- `src/utils/formato.ts` — formato único de fechas y nombres legibles de los estados (`en_revision` → "En revisión").
- Usa `HashRouter` (`/#/servicios`), que funciona en GitHub Pages sin configuración. En desarrollo hay que agregar `http://localhost:5174` a `CORS_ORIGINS` de `backend/.env`.
