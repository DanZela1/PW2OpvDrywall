import { defineConfig, type Plugin } from 'vite'
import purgecss from 'vite-plugin-purgecss'
import handlebars from 'vite-plugin-handlebars'

// En GitHub Pages el sitio vive en https://USUARIO.github.io/NOMBRE-DEL-REPO/
// El workflow de GitHub Actions entrega GITHUB_REPOSITORY (usuario/repo); en local se usa el nombre por defecto.
// Para otro caso (dominio propio o sitio de usuario) se puede forzar con VITE_BASE=/
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'PW2OpvDrywall'
const baseProduccion = process.env.VITE_BASE ?? `/${repo}/`

// Vite agrega la base a imágenes, CSS y JS, pero NO a los enlaces <a href="/..."> (menú, footer).
// Este plugin se la agrega para que la navegación funcione bajo /NOMBRE-DEL-REPO/
const prefijarEnlaces = (base: string): Plugin => ({
  name: 'prefijar-enlaces-internos',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html: string) => html.replace(/(<a\b[^>]*\shref=")\/(?!\/)/g, `$1${base}`),
  },
})

// En producción la app React se publica dentro del sitio, en /app/ (ver .github/workflows/deploy.yml).
// En desarrollo corre aparte en el puerto 5174: este plugin redirige ahí los enlaces /app/... del menú.
const redirigirAppReact = (): Plugin => ({
  name: 'redirigir-app-react',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/app' || req.url?.startsWith('/app/')) {
        res.statusCode = 302
        res.setHeader('Location', `http://localhost:5174${req.url.slice(4) || '/'}`)
        res.end()
        return
      }
      next()
    })
  },
})

export default defineConfig(({ command }) => ({
  base: command === 'build' ? baseProduccion : '/',

  build: {
    cssMinify: true,
    cssCodeSplit: false, // ✅ un solo archivo CSS
    rollupOptions: {
      input: {
        main: 'index.html',
        acercaDe: 'html/acercaDe.html',
        contactenos: 'html/contactenos.html',
        formRegistro: 'html/formRegistro.html',
        galeria: 'html/galeria.html',
        nuestrosProgramas: 'html/nuestrosProgramas.html',
        porqueOpv: 'html/porqueOpv.html',
        preguntasFrecuentes: 'html/preguntasFrecuentes.html',
        terminosYcondiciones: 'html/terminosYcondiciones.html',
        privacidad: 'html/privacidad.html',
        testimonios: 'html/testimonios.html',
      }
    }
  },

  server: {
    port: 5173,
    strictPort: true, // si 5173 está ocupado, falla en vez de cambiar de puerto (el CORS de la API espera 5173)
  },

  plugins: [
    prefijarEnlaces(baseProduccion),
    redirigirAppReact(),
    handlebars({
      partialDirectory: './partials',
      context: { anio: new Date().getFullYear() }, // año del pie de página ({{anio}} en partials/footer.hbs)
    }),
    purgecss({
      content: [
        './index.html',
        './html/**/*.html',
        './javascript/**/*.ts',
      ],
    }),
  ],
}))