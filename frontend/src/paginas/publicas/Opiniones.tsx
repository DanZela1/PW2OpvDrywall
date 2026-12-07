import { useState, type ChangeEvent, type FormEvent } from 'react';
import { api } from '../../servicios/cliente';
import { urlArchivo } from '../../servicios/archivos';
import { usarLista } from '../../hooks/usarLista';
import { mensajeError } from '../../tipos';
import Mensajes from '../../componentes/Mensajes';
import Cargando from '../../componentes/Cargando';
import ErrorCampo from '../../componentes/ErrorCampo';
import { prepararFoto } from '../../utils/imagen';
import BotonEnviar from '../../componentes/BotonEnviar';

// Pantalla /#/opiniones. Endpoints: GET /testimonios (solo muestra los aprobados) y POST /testimonios (queda pendiente
// hasta que un administrador lo apruebe en /#/admin/testimonios).
interface Testimonio {
  id: number;
  nombre: string;
  rol: string | null;
  texto: string;
  calificacion: number | null;
  foto: string | null;
}

interface Datos { nombre: string; rol: string; texto: string; calificacion: string; correo: string }
type Errores = Partial<Record<keyof Datos | 'foto', string>>;

const VACIO: Datos = { nombre: '', rol: '', texto: '', calificacion: '', correo: '' };
const MAX_TEXTO = 600;
const MAX_ORIGINAL_MB = 25; // la foto se reduce sola antes de enviarla

function validar(d: Datos, foto: File | null): Errores {
  const e: Errores = {};
  if (!d.nombre.trim()) e.nombre = 'Escribe tu nombre.';
  if (!d.texto.trim()) e.texto = 'Cuéntanos tu experiencia.';
  if (d.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo.trim())) e.correo = 'El correo no es válido.';
  if (foto && !foto.type.startsWith('image/')) e.foto = 'El archivo debe ser una imagen (JPG, PNG, WebP…).';
  else if (foto && foto.size > MAX_ORIGINAL_MB * 1024 * 1024) e.foto = `La foto original no puede pesar más de ${MAX_ORIGINAL_MB} MB.`;
  return e;
}

const estrellas = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);

export default function Opiniones() {
  const { datos: lista, cargando, error } = usarLista<Testimonio>('/testimonios', { limite: 50, ordenarPor: 'createdAt', dir: 'desc', estado: 'aprobado' });

  const [datos, setDatos] = useState<Datos>(VACIO);
  const [foto, setFoto] = useState<File | null>(null);
  const [errores, setErrores] = useState<Errores>({});
  const [enviando, setEnviando] = useState(false);
  const [estado, setEstado] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  // Cambia al enviar para vaciar el campo de archivo (los inputs de archivo no se controlan desde React)
  const [versionFoto, setVersionFoto] = useState(0);

  const cambiar = (campo: keyof Datos) => (ev: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const valor = ev.target.value;
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  async function enviar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const encontrados = validar(datos, foto);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      setEstado({ tipo: 'error', texto: 'Revisa los campos marcados.' });
      return;
    }
    setEnviando(true);
    setEstado(null);
    try {
      // Con foto la petición es multipart (FormData); los campos opcionales vacíos no se envían
      const formulario = new FormData();
      formulario.append('nombre', datos.nombre.trim());
      formulario.append('texto', datos.texto.trim());
      if (datos.rol.trim()) formulario.append('rol', datos.rol.trim());
      if (datos.calificacion) formulario.append('calificacion', datos.calificacion);
      if (datos.correo.trim()) formulario.append('correo', datos.correo.trim());
      if (foto) formulario.append('foto', await prepararFoto(foto));
      const { data } = await api.post<{ mensaje: string }>('/testimonios', formulario);
      setDatos(VACIO);
      setFoto(null);
      setVersionFoto((v) => v + 1);
      setEstado({ tipo: 'ok', texto: data.mensaje });
    } catch (e) {
      setEstado({ tipo: 'error', texto: e instanceof Error && !('isAxiosError' in e) ? e.message : mensajeError(e) });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <div className="pagina-centrada">
        <h1>Testimonios de Nuestros Clientes</h1>
      </div>

      {cargando && <Cargando texto="Cargando testimonios…" />}
      <Mensajes error={error} />
      {!cargando && !error && lista.length === 0 && (
        <p style={{ textAlign: 'center', margin: '20px 0' }}>Todavía no hay testimonios publicados. ¡Sé el primero en dejar el tuyo!</p>
      )}

      <section className="contenedor" style={{ padding: 0 }}>
        {lista.map((t) => (
          <div key={t.id} className="tarjeta">
            {t.foto ? (
              <img src={urlArchivo(t.foto)} alt={`Foto de ${t.nombre}`} />
            ) : (
              <div className="avatar" aria-hidden="true">{t.nombre.charAt(0).toUpperCase()}</div>
            )}
            <div className="info">
              <h3>{t.nombre}{t.rol ? ` - ${t.rol}` : ''}</h3>
              {t.calificacion && <span className="estrellas" aria-label={`${t.calificacion} de 5 estrellas`}>{estrellas(t.calificacion)}</span>}
              <p>&ldquo;{t.texto}&rdquo;</p>
            </div>
          </div>
        ))}
      </section>

      <section className="formulario-opinion" style={{ padding: 28 }} aria-labelledby="titulo-opinion">
        <h3 id="titulo-opinion">Deja tu opinión</h3>
        <p>Tu testimonio se publicará cuando nuestro equipo lo revise.</p>
        <form onSubmit={enviar} noValidate>
          <label htmlFor="op-nombre">Nombre *</label>
          <input id="op-nombre" maxLength={100} autoComplete="name" value={datos.nombre} onChange={cambiar('nombre')} aria-invalid={!!errores.nombre} aria-describedby="op-nombre-error" />
          <ErrorCampo id="op-nombre-error" texto={errores.nombre} />

          <label htmlFor="op-rol">¿Qué trabajo te hicimos? (opcional)</label>
          <input id="op-rol" maxLength={100} placeholder="Ej.: Propietaria de vivienda" value={datos.rol} onChange={cambiar('rol')} />

          <label htmlFor="op-texto">Tu opinión *</label>
          <textarea id="op-texto" rows={5} maxLength={MAX_TEXTO} value={datos.texto} onChange={cambiar('texto')} aria-invalid={!!errores.texto} aria-describedby="op-texto-error" />
          <span className="contador">{datos.texto.length}/{MAX_TEXTO}</span>
          <ErrorCampo id="op-texto-error" texto={errores.texto} />

          <label htmlFor="op-calificacion">Calificación (opcional)</label>
          <select id="op-calificacion" value={datos.calificacion} onChange={cambiar('calificacion')}>
            <option value="">Sin calificar</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{estrellas(n)} ({n})</option>)}
          </select>

          <label htmlFor="op-correo">Correo (opcional, no se publica)</label>
          <input id="op-correo" type="email" maxLength={120} autoComplete="email" value={datos.correo} onChange={cambiar('correo')} aria-invalid={!!errores.correo} aria-describedby="op-correo-error" />
          <ErrorCampo id="op-correo-error" texto={errores.correo} />

          <label htmlFor="op-foto">Tu foto (opcional; se ajusta sola)</label>
          <input
            key={versionFoto} id="op-foto" type="file" accept="image/*"
            onChange={(e) => { setFoto(e.target.files?.[0] ?? null); setErrores((x) => ({ ...x, foto: undefined })); }}
            aria-invalid={!!errores.foto} aria-describedby="op-foto-error"
          />
          <ErrorCampo id="op-foto-error" texto={errores.foto} />

          <BotonEnviar cargando={enviando} textoCargando="Enviando…">Enviar testimonio</BotonEnviar>
          {estado && (
            <p className={`mensaje ${estado.tipo === 'ok' ? 'ok' : 'error'}`} role={estado.tipo === 'ok' ? 'status' : 'alert'}>{estado.texto}</p>
          )}
        </form>
      </section>
    </>
  );
}
