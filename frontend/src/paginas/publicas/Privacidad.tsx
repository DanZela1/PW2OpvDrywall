// Política de privacidad (/#/privacidad). Mismo texto que html/privacidad.html del sitio estático.
// Describe los datos que de verdad recogen los formularios del sitio y la API.
export const SECCIONES_PRIVACIDAD: ReadonlyArray<readonly [string, string]> = [
  ['1. Qué datos recopilamos', 'Solo los que usted escribe en nuestros formularios: nombre, correo electrónico, teléfono, ubicación y descripción del proyecto (cotizaciones); nombre, correo y mensaje (contacto); nombre, correo, teléfono, experiencia y, si lo adjunta, su currículum (postulaciones); nombre, texto, calificación y, si la adjunta, una foto (testimonios); y nombre, correo y contraseña si crea una cuenta.'],
  ['2. Para qué los usamos', 'Para responder sus solicitudes, preparar y dar seguimiento a cotizaciones y proyectos, avisarle por correo de los cambios de estado, evaluar postulaciones de empleo y publicar los testimonios que usted envía, una vez aprobados por nuestro equipo.'],
  ['3. Contraseñas y seguridad', 'Las contraseñas se guardan cifradas: nadie del equipo puede verlas. Los currículums no son públicos y solo los puede descargar un administrador con sesión iniciada. El acceso a la administración está protegido por usuario y contraseña.'],
  ['4. Qué se publica', 'De un testimonio aprobado se muestran el nombre, el texto, la calificación y la foto, si la envió; nunca su correo. El resto de los datos no se publica en el sitio.'],
  ['5. Con quién los compartimos', 'OPV Drywall no vende ni comparte su información personal con terceros, salvo cuando la ley lo exija. Los correos de aviso se envían a través de nuestro proveedor de correo electrónico.'],
  ['6. Sesión en el navegador', 'Al iniciar sesión guardamos un identificador de sesión en el almacenamiento de su navegador. Por defecto se borra al cerrar la pestaña; si marca «Mantener la sesión iniciada en este equipo», se conserva hasta que pulse «Cerrar sesión» o hasta que la sesión venza. No usamos cookies de publicidad ni de seguimiento.'],
  ['7. Sus derechos', 'Puede pedirnos en cualquier momento que le mostremos, corrijamos o eliminemos sus datos personales escribiendo a opvdrywall@gmail.com.'],
  ['8. Cambios a esta política', 'Podemos actualizar esta política cuando cambien nuestros servicios. La versión vigente es siempre la publicada en esta página.'],
  ['9. Contacto', 'Para cualquier pregunta sobre esta política o sobre sus datos: opvdrywall@gmail.com — London, Ontario, Canadá.'],
];

export default function Privacidad() {
  return (
    <>
      <section className="hero_terminos">
        <h1>Política de Privacidad</h1>
        <p>Última actualización: 2026</p>
      </section>

      <div className="cuerpo_terminos_condiciones">
        <p>
          En OPV Drywall respetamos su privacidad. Esta política explica qué datos personales recopilamos a través de este
          sitio, para qué los usamos y cómo los protegemos.
        </p>
        {SECCIONES_PRIVACIDAD.map(([titulo, texto]) => (
          <div key={titulo}>
            <h2>{titulo}</h2>
            <p>{texto}</p>
          </div>
        ))}
      </div>
    </>
  );
}
