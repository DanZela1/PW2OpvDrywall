import { enviarCorreo, enviarEnSegundoPlano } from './correo';
import { construirCorreo } from './plantillas';

// Todas las funciones de este archivo se usan SIN await desde los controladores:
// el correo se manda en segundo plano y un fallo de SMTP nunca afecta la respuesta de la API.

const destinoAdmin = (): string | undefined => process.env.CORREO_ADMIN || process.env.SMTP_USER;

// Dirección del sitio web público (sitio estático): botón "Ir al sitio" de los correos
const urlSitio = (): string => (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');

// Dirección de la app React (pantallas de cuenta, recuperar contraseña y "Consultar proyecto"). APP_URL en .env;
// por defecto el puerto de desarrollo. En GitHub Pages es la dirección del sitio + /app

const urlApp = (): string => (process.env.APP_URL || 'http://localhost:5174').replace(/\/+$/, '');

// ---------------------------------------------------------------------------
// Usuarios
// ---------------------------------------------------------------------------
export function notificarBienvenida(u: { nombre: string; correo: string }): void {
  const { html, texto } = construirCorreo({
    titulo: '¡Bienvenido a OPV Drywall!',
    saludo: `Hola ${u.nombre},`,
    parrafos: [
      'Tu cuenta se creó correctamente. Desde ahora puedes solicitar cotizaciones y dar seguimiento a tus proyectos.',
    ],
    boton: { texto: 'Iniciar sesión', url: `${urlApp()}/#/login` },
    nota: `También puedes visitar nuestro sitio: ${urlSitio()}`,
  });
  enviarEnSegundoPlano({ para: u.correo, asunto: 'Bienvenido a OPV Drywall', texto, html });
}

export const MINUTOS_ENLACE_RECUPERACION = 30;

export function notificarRecuperacionPassword(u: { nombre: string; correo: string }, token: string): void {
  // La pantalla para crear la nueva contraseña está en la app React (APP_URL), no en el sitio estático
  const enlace = `${urlApp()}/#/restablecer?token=${encodeURIComponent(token)}`;
  const { html, texto } = construirCorreo({
    titulo: 'Recupera tu contraseña',
    saludo: `Hola ${u.nombre},`,
    parrafos: [
      'Recibimos una solicitud para restablecer la contraseña de tu cuenta.',
      `El enlace funciona una sola vez y vence en ${MINUTOS_ENLACE_RECUPERACION} minutos.`,
    ],
    boton: { texto: 'Crear nueva contraseña', url: enlace },
    nota: 'Si tú no lo solicitaste, ignora este mensaje: tu contraseña actual sigue siendo válida.',
  });
  enviarEnSegundoPlano({ para: u.correo, asunto: 'Recupera tu contraseña de OPV Drywall', texto, html });
}

export function notificarPasswordCambiada(u: { nombre: string; correo: string }): void {
  const { html, texto } = construirCorreo({
    titulo: 'Tu contraseña fue cambiada',
    saludo: `Hola ${u.nombre},`,
    parrafos: ['La contraseña de tu cuenta se cambió correctamente.'],
    nota: 'Si no fuiste tú, comunícate con nosotros de inmediato.',
  });
  enviarEnSegundoPlano({ para: u.correo, asunto: 'Tu contraseña de OPV Drywall fue cambiada', texto, html });
}

// ---------------------------------------------------------------------------
// Cotizaciones
// ---------------------------------------------------------------------------
interface DatosCotizacion {
  id: number;
  nombre: string;
  correo: string;
  telefono: string;
  tipoServicio: string;
  ubicacion: string;
  descripcion: string;
}

// Confirmación al cliente + aviso al administrador cuando se crea una cotización
export async function notificarNuevaCotizacion(c: DatosCotizacion): Promise<void> {
  const resumen: Array<[string, string]> = [
    ['Número de cotización', String(c.id)],
    ['Servicio', c.tipoServicio],
    ['Ubicación', c.ubicacion],
    ['Descripción', c.descripcion],
  ];

  // 1. Confirmación al cliente
  const cliente = construirCorreo({
    titulo: 'Recibimos tu solicitud de cotización',
    saludo: `Hola ${c.nombre},`,
    parrafos: [
      'Gracias por contactar a OPV Drywall. Recibimos tu solicitud con los siguientes datos:',
      'Nuestro equipo la revisará y te responderá lo antes posible.',
    ],
    datos: resumen,
  });
  await enviarCorreo({
    para: c.correo,
    asunto: `Recibimos tu solicitud de cotización #${c.id}`,
    texto: cliente.texto,
    html: cliente.html,
  });

  // 2. Aviso al administrador
  const admin = destinoAdmin();
  if (admin) {
    const aviso = construirCorreo({
      titulo: 'Nueva solicitud de cotización',
      parrafos: ['Se registró una nueva solicitud. Puedes gestionarla desde el panel de administración.'],
      datos: [['Cliente', c.nombre], ['Correo', c.correo], ['Teléfono', c.telefono], ...resumen],
    });
    await enviarCorreo({
      para: admin,
      asunto: `Nueva cotización #${c.id}: ${c.tipoServicio} (${c.nombre})`,
      texto: aviso.texto,
      html: aviso.html,
    });
  }
}

const TEXTO_ESTADO: Record<string, string> = {
  pendiente: 'está pendiente de revisión',
  en_revision: 'está siendo revisada por nuestro equipo',
  enviada: 'ya fue enviada: revisa tu correo o te contactaremos con el detalle',
  aceptada: 'fue aceptada. ¡Gracias por confiar en nosotros!',
  rechazada: 'no pudo ser aprobada en esta ocasión',
};

// Avisa al cliente que cambió el estado de su cotización
export function notificarCambioEstado(
  c: { id: number; nombre: string; correo: string },
  estadoNuevo: string,
  comentario?: string | null,
): void {
  const { html, texto } = construirCorreo({
    titulo: `Actualización de tu cotización #${c.id}`,
    saludo: `Hola ${c.nombre},`,
    parrafos: [
      `Tu solicitud de cotización #${c.id} ${TEXTO_ESTADO[estadoNuevo] ?? `cambió a "${estadoNuevo}"`}.`,
      ...(comentario ? [`Comentario del equipo: ${comentario}`] : []),
    ],
  });
  enviarEnSegundoPlano({ para: c.correo, asunto: `Tu cotización #${c.id} fue actualizada`, texto, html });
}

// ---------------------------------------------------------------------------
// Contacto y testimonios (avisos para el administrador)
// ---------------------------------------------------------------------------
export function notificarContacto(m: { nombre: string; correo: string; mensaje: string }): void {
  // Acuse de recibo para quien escribió
  const acuse = construirCorreo({
    titulo: 'Recibimos tu mensaje',
    saludo: `Hola ${m.nombre},`,
    parrafos: ['Gracias por escribirnos. Recibimos tu mensaje y te responderemos lo antes posible.'],
    datos: [['Tu mensaje', m.mensaje]],
  });
  enviarEnSegundoPlano({ para: m.correo, asunto: 'Recibimos tu mensaje - OPV Drywall', texto: acuse.texto, html: acuse.html });

  // Aviso para el equipo
  const admin = destinoAdmin();
  if (!admin) return;
  const { html, texto } = construirCorreo({
    titulo: 'Nuevo mensaje de contacto',
    parrafos: ['Alguien escribió desde el formulario de contacto del sitio.'],
    datos: [['Nombre', m.nombre], ['Correo', m.correo], ['Mensaje', m.mensaje]],
  });
  enviarEnSegundoPlano({ para: admin, asunto: `Mensaje de contacto de ${m.nombre}`, texto, html });
}

export function notificarNuevoTestimonio(t: { id: number; nombre: string; texto: string }): void {
  const admin = destinoAdmin();
  if (!admin) return;
  const { html, texto } = construirCorreo({
    titulo: 'Nuevo testimonio por aprobar',
    parrafos: ['Un cliente envió un testimonio. No se publica hasta que lo apruebes en el panel de administración.'],
    datos: [['Número', String(t.id)], ['Nombre', t.nombre], ['Testimonio', t.texto]],
  });
  enviarEnSegundoPlano({ para: admin, asunto: `Testimonio #${t.id} pendiente de aprobación`, texto, html });
}

// ---------------------------------------------------------------------------
// Proyectos
// ---------------------------------------------------------------------------
// Enlace a la pantalla "Consultar proyecto" con el correo y el código ya escritos (ConsultaProyecto.tsx los lee)
const enlaceConsulta = (p: { codigo: string; clienteCorreo: string }): string =>
  `${urlApp()}/#/consulta?correo=${encodeURIComponent(p.clienteCorreo)}&codigo=${encodeURIComponent(p.codigo)}`;

const TEXTO_ESTADO_PROYECTO: Record<string, string> = {
  'Cotización enviada': 'está registrado y pronto nos pondremos en contacto para coordinar el inicio',
  'Cotización aceptada': 'tiene su cotización aceptada; pronto coordinaremos contigo la fecha de inicio',
  'En ejecución': 'ya está en ejecución: nuestro equipo comenzó los trabajos',
  Finalizado: 'fue finalizado. ¡Gracias por confiar en OPV Drywall!',
};

// Le da al cliente su código de seguimiento. Se usa al crear un proyecto (a mano o al aceptar una cotización).
export function notificarProyectoCreado(
  p: { codigo: string; clienteCorreo: string; estado: string },
  o: { nombre?: string; cotizacionId?: number; aceptada?: boolean; comentario?: string | null } = {},
): void {
  const { html, texto } = construirCorreo({
    titulo: o.aceptada ? 'Tu cotización fue aceptada' : 'Tu proyecto ya está registrado',
    saludo: o.nombre ? `Hola ${o.nombre},` : 'Hola,',
    parrafos: [
      o.aceptada
        ? `Tu cotización #${o.cotizacionId} fue aceptada. ¡Gracias por confiar en OPV Drywall! Ya registramos tu proyecto.`
        : 'Registramos tu proyecto en OPV Drywall.',
      ...(o.comentario ? [`Comentario del equipo: ${o.comentario}`] : []),
      'Con este código y el correo donde recibes este mensaje puedes consultar el avance de tu proyecto cuando quieras. Guárdalo.',
    ],
    datos: [['Código del proyecto', p.codigo], ['Correo registrado', p.clienteCorreo], ['Estado', p.estado]],
    boton: { texto: 'Consultar mi proyecto', url: enlaceConsulta(p) },
  });
  enviarEnSegundoPlano({ para: p.clienteCorreo, asunto: `Tu proyecto ${p.codigo} - OPV Drywall`, texto, html });
}

// Avisa al cliente cuando el proyecto cambia de estado
export function notificarCambioEstadoProyecto(
  p: { codigo: string; clienteCorreo: string; estado: string },
  comentario?: string | null,
): void {
  const { html, texto } = construirCorreo({
    titulo: `Actualización de tu proyecto ${p.codigo}`,
    saludo: 'Hola,',
    parrafos: [
      `Tu proyecto ${p.codigo} ${TEXTO_ESTADO_PROYECTO[p.estado] ?? `cambió a "${p.estado}"`}.`,
      ...(comentario ? [`Comentario del equipo: ${comentario}`] : []),
    ],
    boton: { texto: 'Ver el seguimiento', url: enlaceConsulta(p) },
  });
  enviarEnSegundoPlano({ para: p.clienteCorreo, asunto: `Tu proyecto ${p.codigo} fue actualizado`, texto, html });
}

// ---------------------------------------------------------------------------
// Postulaciones de trabajo
// ---------------------------------------------------------------------------
export function notificarNuevaPostulacion(p: { id: number; nombre: string; correo: string; telefono: string; experiencia?: string | null; cv?: string | null }): void {
  // Confirmación para quien se postuló
  const confirmacion = construirCorreo({
    titulo: 'Recibimos tu postulación',
    saludo: `Hola ${p.nombre},`,
    parrafos: [
      'Gracias por tu interés en formar parte de OPV Drywall. Recibimos tu postulación.',
      'Si tu perfil encaja con lo que necesitamos, nos pondremos en contacto contigo.',
    ],
  });
  enviarEnSegundoPlano({ para: p.correo, asunto: 'Recibimos tu postulación - OPV Drywall', texto: confirmacion.texto, html: confirmacion.html });

  // Aviso para el equipo (el CV no se adjunta: se descarga desde el panel con sesión de administrador)
  const admin = destinoAdmin();
  if (!admin) return;
  const aviso = construirCorreo({
    titulo: 'Nueva postulación de trabajo',
    parrafos: ['Alguien se postuló desde el sitio. Puedes revisarla y descargar su CV desde el panel de administración.'],
    datos: [
      ['Número', String(p.id)],
      ['Nombre', p.nombre],
      ['Correo', p.correo],
      ['Teléfono', p.telefono],
      ['Experiencia', p.experiencia || 'No indicada'],
      ['CV adjunto', p.cv ? 'Sí' : 'No'],
    ],
  });
  enviarEnSegundoPlano({ para: admin, asunto: `Nueva postulación #${p.id}: ${p.nombre}`, texto: aviso.texto, html: aviso.html });
}

const TEXTO_ESTADO_POSTULACION: Record<string, string> = {
  revisada: 'ya fue revisada por nuestro equipo. Si tu perfil encaja, nos pondremos en contacto contigo.',
  aceptada: 'fue aceptada. ¡Felicidades! Pronto nos comunicaremos contigo para los siguientes pasos.',
  rechazada: 'no continuará en este proceso por ahora. Gracias por tu interés en OPV Drywall; puedes volver a postularte más adelante.',
};

// Avisa a quien se postuló cuando el administrador cambia el estado de su postulación (la "nueva" no genera aviso)
export function notificarCambioEstadoPostulacion(p: { nombre: string; correo: string }, estado: string): void {
  const texto = TEXTO_ESTADO_POSTULACION[estado];
  if (!texto) return;
  const correo = construirCorreo({
    titulo: 'Novedades de tu postulación',
    saludo: `Hola ${p.nombre},`,
    parrafos: [`Tu postulación ${texto}`],
  });
  enviarEnSegundoPlano({ para: p.correo, asunto: 'Novedades de tu postulación - OPV Drywall', texto: correo.texto, html: correo.html });
}
