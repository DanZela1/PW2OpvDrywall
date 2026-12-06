# Casos de prueba (plantilla para completar)

Marca **OK / FALLA** y anota la fecha y quién probó. Requisitos: API en `:3000`, app React en `:5174`, `npm run seed --prefix backend` ejecutado.

| # | Caso | Pasos | Resultado esperado | Resultado | Responsable | Fecha |
|---|---|---|---|---|---|---|
| 1 | Login admin | `#/login` con el correo del admin y `ADMIN_PASSWORD` | Entra a `#/admin` | | | |
| 2 | Login incorrecto | Contraseña errada | Mensaje de error, no entra | | | |
| 3 | Ruta protegida | Abrir `#/admin` sin sesión | Redirige a `#/login` | | | |
| 4 | Opinión con foto | `#/opiniones`, llenar y enviar con foto | Mensaje "se publicará cuando sea aprobado" | | | |
| 5 | Aprobar opinión | Admin → Testimonios → Aprobar | Aparece en `#/opiniones` | | | |
| 6 | Validación opinión | Enviar texto vacío | Errores por campo, sin llamada a la API | | | |
| 7 | Cotización con detalle | Admin → Cotizaciones → Nueva, agregar líneas | Se crea con subtotal, ISV y total correctos | | | |
| 8 | Editar líneas | Detalle de cotización → Editar líneas | Totales y historial se actualizan | | | |
| 9 | Editar aceptada | Aceptar cotización y editar líneas | Bloqueado (409) | | | |
| 10 | Aceptar cotización | Cambiar estado a aceptada | Se crea el proyecto con código OPV-AAAA-NNNN | | | |
| 11 | Postulación con CV | `#/postular` con PDF | Mensaje de éxito; CV descargable por el admin | | | |
| 12 | Cambio de estado postulación | Admin → Postulaciones → cambiar estado | Estado actualizado (y correo si SMTP está configurado) | | | |
| 13 | Menú móvil | Ancho < 700 px | Botón de menú abre y cierra la navegación | | | |
| 14 | Ruta inexistente | `#/xyz` | Página "No encontrada" | | | |
