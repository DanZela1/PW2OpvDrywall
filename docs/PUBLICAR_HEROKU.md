# Publicar OPV Drywall en Heroku

Esta guía deja **todo el proyecto en una sola dirección de Heroku**:

| Dirección | Qué se ve |
|---|---|
| `https://<tu-app>.herokuapp.com/` | Sitio público (Inicio, Galería, Contáctenos, formulario de cotización...) |
| `https://<tu-app>.herokuapp.com/app/` | App React (cuenta del cliente y panel de administración) |
| `https://<tu-app>.herokuapp.com/api/...` | API REST |
| `https://<tu-app>.herokuapp.com/api-docs` | Documentación Swagger |

Como todo sale del mismo servidor, no hace falta configurar CORS ni compilar con la dirección de la API.

> El proyecto ya está preparado para Heroku: tiene `Procfile`, el script `heroku-postbuild`, lee la base de datos
> de JawsDB y sirve el sitio y la app desde Express. Solo hay que seguir los pasos.

---

## 0. Antes de empezar: lo que cuesta

Heroku **ya no tiene plan gratuito**. Precios al momento de escribir esta guía (confírmalos en heroku.com/pricing):

| Recurso | Plan recomendado | Precio |
|---|---|---|
| Servidor (dyno) | **Basic**: no se duerme | Hasta **7 USD/mes**; se cobra por hora, si lo apagas pagas menos |
| | Eco: se duerme tras 30 min sin visitas | 5 USD/mes por 1000 horas compartidas |
| Base de datos MySQL | **JawsDB, plan Kitefin** | Gratis (pide tarjeta registrada, pero no cobra). Espacio pequeño, de sobra para el proyecto |

**Si eres estudiante:** con el **GitHub Student Developer Pack** (education.github.com/pack) Heroku da **13 USD de crédito al mes**, que cubre el plan Basic. Se solicita en heroku.com/github-students. Hay que ser mayor de 18 años, y el crédito no sirve para "Heroku Teams": crea la app en tu cuenta personal.

---

## 1. Lo que necesitas instalar

1. **Cuenta de Heroku** en signup.heroku.com. Heroku exige **verificación en dos pasos**: ten a mano una app como Google Authenticator o Salesforce Authenticator.
2. **Tarjeta registrada** en *Account settings → Billing* (necesaria aunque uses créditos de estudiante o el plan gratuito de JawsDB).
3. **Git**: git-scm.com.
4. **Heroku CLI**: devcenter.heroku.com/articles/heroku-cli (en Windows, el instalador de 64 bits). Comprueba en una terminal nueva:

```bash
heroku --version
```

---

## 2. Tener el proyecto en Git

Heroku recibe el código con `git push`. Usa la versión del proyecto **que incluye este archivo** (`docs/PUBLICAR_HEROKU.md`), porque trae los cambios para Heroku.

**Si ya tienen el repositorio de GitHub clonado:** copia encima los archivos del proyecto nuevo (sin `node_modules`), revisa los cambios y súbelos:

```bash
git add .
```

```bash
git commit -m "Preparar el proyecto para Heroku"
```

```bash
git push origin main
```

**Si no está en Git todavía:** dentro de la carpeta del proyecto:

```bash
git init
```

```bash
git add .
```

```bash
git commit -m "Proyecto OPV Drywall"
```

```bash
git branch -M main
```

> ⚠️ **Nunca subas `backend/.env`.** El `.gitignore` ya lo excluye. Las contraseñas se configuran en Heroku (paso 5).

---

## 3. Crear la aplicación en Heroku

Desde la carpeta del proyecto:

```bash
heroku login
```

Se abre el navegador para iniciar sesión. Después crea la app (el nombre debe ser único en todo Heroku, en minúsculas y con guiones):

```bash
heroku create opv-drywall-tuapellido
```

Esto crea la app y agrega a tu repositorio un destino `heroku` para hacer `git push`. Anota la **dirección** que muestra: Heroku añade al final unas letras al azar, por ejemplo `https://opv-drywall-tuapellido-1a2b3c4d5e6f.herokuapp.com/`. La puedes volver a ver con:

```bash
heroku info
```

(campo *Web URL*).

---

## 4. Agregar la base de datos MySQL (JawsDB)

```bash
heroku addons:create jawsdb:kitefin
```

Esto crea una base MySQL y guarda sola la variable `JAWSDB_URL` en la app. **No hay que copiar usuario ni contraseña:** la API la lee automáticamente. Las tablas se crean solas al arrancar.

> El plan gratuito permite **10 conexiones a la vez**. Por eso en el paso 5 se baja `DB_POOL_MAX` a 4: así quedan conexiones libres para cargar los datos iniciales mientras la app está encendida.

---

## 5. Configurar las variables de entorno

Son las mismas de `backend/.env`, pero se guardan en Heroku. Primero genera un secreto nuevo para los tokens:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Luego configura todo (cambia los valores en mayúsculas; `TU-URL` es la dirección del paso 3, **sin** `/` al final):

```bash
heroku config:set JWT_SECRET=PEGA_AQUI_EL_SECRETO ADMIN_PASSWORD=UnaClaveSeguraDe12oMas TRUST_PROXY=1 DB_POOL_MAX=4 FRONTEND_URL=https://TU-URL.herokuapp.com APP_URL=https://TU-URL.herokuapp.com/app
```

| Variable | Para qué |
|---|---|
| `JWT_SECRET` | Firma los tokens de sesión. Debe ser nueva, no la de tu computadora |
| `ADMIN_PASSWORD` | Contraseña del administrador que crea el *seed* (mínimo 12 caracteres) |
| `TRUST_PROXY=1` | Heroku pasa las visitas por un proxy: así el límite de intentos de login cuenta la IP real de cada visitante |
| `DB_POOL_MAX=4` | Conexiones a MySQL (ver el paso 4) |
| `FRONTEND_URL`, `APP_URL` | Enlaces que llevan los correos (botón "Ir al sitio", recuperar contraseña, consultar proyecto) |

**Correos (opcional pero recomendado):** los mismos valores que funcionan en tu `.env` local:

```bash
heroku config:set SMTP_HOST=smtp.gmail.com SMTP_PORT=465 SMTP_USER=tucorreo@gmail.com SMTP_PASS=LA_CONTRASENA_DE_APLICACION CORREO_REMITENTE="OPV Drywall" CORREO_ADMIN=tucorreo@gmail.com
```

> `SMTP_PASS` es la **contraseña de aplicación** de 16 letras de Gmail, escrita sin espacios.
> También puedes escribir las variables en el panel: tu app → **Settings → Reveal Config Vars**.

Comprueba que quedaron guardadas:

```bash
heroku config
```

---

## 6. Subir el proyecto

```bash
git push heroku main
```

Heroku instala y compila todo. En la salida verás, en este orden:

1. `npm ci` en la raíz.
2. `heroku-postbuild`: instala `backend` y `frontend`, compila el sitio, la API y la app React.
3. `Launching... done` con la dirección de la app.

Tarda entre 2 y 4 minutos la primera vez.

Elige el tipo de servidor (recomendado **Basic** para que no se duerma):

```bash
heroku ps:type web=basic
```

---

## 7. Cargar los datos iniciales (solo la primera vez)

```bash
heroku run "npm run seed:prod --prefix backend"
```

Debe terminar con líneas como `Administrador creado -> admin@opvdrywall.com`, `Servicios cargados: 6` y `Fotos de galería cargadas: 13`. Si lo ejecutas otra vez no duplica nada.

---

## 8. Probar

```bash
heroku open
```

| Prueba | Resultado esperado |
|---|---|
| `https://TU-URL.herokuapp.com/api/salud` | `{"ok":true,...}` |
| Inicio del sitio | Se ve completo, con imágenes |
| Formulario de cotización del sitio | "Tu solicitud fue enviada correctamente" |
| Menú → **Mi cuenta** | Abre la app React en `/app/#/login` |
| Iniciar sesión con `admin@opvdrywall.com` y tu `ADMIN_PASSWORD` | Entra al panel con estadísticas |
| Servicios y Galería | Se ven las fotos de ejemplo |
| `https://TU-URL.herokuapp.com/api-docs` | Swagger |

Para ver lo que pasa en el servidor (errores, peticiones) en tiempo real:

```bash
heroku logs --tail
```

---

## 9. Importante: los archivos subidos no son permanentes

Heroku **borra los archivos que se guardan en el disco** cada vez que la app se reinicia: al hacer `git push`, con `heroku restart`, al menos una vez al día y, en el plan Eco, cada vez que se duerme.

| Archivo | Qué pasa al reiniciar |
|---|---|
| Fotos de ejemplo del *seed* (servicios y galería) | **Se recuperan solas**: la API las vuelve a copiar al arrancar |
| Imágenes que suba el administrador (servicios, galería, fotos de testimonios) | **Se pierden**: el registro queda, pero sin imagen |
| CV de las postulaciones | **Se pierden** |
| Datos de la base (usuarios, cotizaciones, proyectos...) | **Se conservan**: están en JawsDB, no en el disco |

Para una presentación o una evaluación esto no es problema: lo que subas durante la demo se ve normalmente. Si después borras o cambias esas imágenes, no queda nada roto en la base. Para un uso real habría que guardar las imágenes en un servicio externo (Cloudinary, Amazon S3).

---

## 10. Actualizar la app después de un cambio

```bash
git add .
```

```bash
git commit -m "Describe el cambio"
```

```bash
git push heroku main
```

Si también usan GitHub, sube el cambio allí con `git push origin main`. El sitio de GitHub Pages sigue funcionando igual que antes: Heroku no lo reemplaza.

---

## 11. Apagar la app para no gastar

```bash
heroku ps:scale web=0
```

Para volver a encenderla:

```bash
heroku ps:scale web=1
```

Para borrarla por completo, con su base de datos (no se puede deshacer):

```bash
heroku apps:destroy
```

---

## 12. Si algo falla

Lo primero siempre es mirar los registros: `heroku logs --tail`.

| Síntoma | Causa y solución |
|---|---|
| Página "Application error" | Mira los registros. Casi siempre es una variable que falta (paso 5) |
| En los registros: `Falta JWT_SECRET` | No se configuró `JWT_SECRET` |
| En los registros: `Access denied` o `ECONNREFUSED` | Falta el complemento JawsDB (paso 4); compruébalo con `heroku addons` |
| `Too many connections` | Baja `DB_POOL_MAX` (por ejemplo a 3) |
| Error `H14 No web processes running` | Enciende el servidor: `heroku ps:scale web=1` |
| La compilación falla en `npm ci` | El `package-lock.json` no coincide con el `package.json`: ejecuta `npm install` en tu computadora, haz commit y vuelve a subir |
| `git push heroku main` dice que `main` no existe | Tu rama se llama `master`: usa `git push heroku master:main` |
| La primera visita tarda unos 10 segundos | Plan Eco: la app estaba dormida. Cámbiala a Basic (paso 6) o ábrela unos minutos antes |
| "Demasiados intentos. Espera unos minutos" | Es el límite de intentos de login. `heroku restart` lo reinicia (también borra las imágenes subidas) |
| No llegan los correos | Revisa las variables `SMTP_*` y que `SMTP_PASS` sea la contraseña de aplicación |
| La imagen de un servicio no aparece | Se subió antes del último reinicio (ver el punto 9). Edita el servicio y súbela de nuevo |

---

## 13. Si expones usando Heroku

El guion de la exposición funciona igual, con estos cambios:

| En el guion local | Con Heroku |
|---|---|
| `http://localhost:5174/#/registro` | `https://TU-URL.herokuapp.com/app/#/registro` |
| `http://localhost:5174/#/admin` | `https://TU-URL.herokuapp.com/app/#/admin` |
| Reiniciar `npm start` antes de exponer | `heroku restart` unos 10 minutos antes (reinicia el límite de intentos de login) y abre la página para "despertarla" |
| Mostrar la terminal de `npm start` | `heroku logs --tail` en una terminal |
| `/api/salud` en localhost | `https://TU-URL.herokuapp.com/api/salud` |

**Plan B:** si falla internet en el aula, ten el proyecto listo para correr en local con `npm start` y sigue el guion original.
