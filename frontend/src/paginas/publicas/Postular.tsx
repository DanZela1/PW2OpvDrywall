import { useState, type ChangeEvent, type FormEvent } from 'react';
import { api } from '../../servicios/cliente';
import ErrorCampo from '../../componentes/ErrorCampo';
import { mensajeError } from '../../tipos';
import BotonEnviar from '../../componentes/BotonEnviar';

// Datos del formulario de postulación (POST /postulaciones)
interface Datos {
  nombre: string;
  correo: string;
  telefono: string;
  experiencia: string;
}
type Campo = keyof Datos;
type Errores = Partial<Record<Campo | 'cv', string>>;

const MAX_CV_MB = 5;
const TIPOS_CV = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const VACIO: Datos = { nombre: '', correo: '', telefono: '', experiencia: '' };

// El teléfono se acepta con espacios o guiones (9876-5432) y se envía solo con dígitos
const soloDigitos = (t: string): string => t.replace(/[\s-]/g, '');

// La experiencia es opcional; la API vuelve a validar todo
function validar(d: Datos, cv: File | null): Errores {
  const e: Errores = {};
  if (!d.nombre.trim()) e.nombre = 'El nombre es requerido.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo.trim())) e.correo = 'El email es requerido y debe ser válido.';
  if (!/^\d{8,10}$/.test(soloDigitos(d.telefono))) e.telefono = 'El teléfono debe tener entre 8 y 10 dígitos.';
  if (cv && !TIPOS_CV.includes(cv.type)) e.cv = 'El CV debe ser un PDF o un documento de Word (.doc, .docx).';
  else if (cv && cv.size > MAX_CV_MB * 1024 * 1024) e.cv = `El CV no puede pesar más de ${MAX_CV_MB} MB.`;
  return e;
}

export default function Postular() {
  const [datos, setDatos] = useState<Datos>(VACIO);
  const [cv, setCv] = useState<File | null>(null);
  // Cambia al enviar para vaciar el campo de archivo (los inputs de archivo no se controlan desde React)
  const [versionCv, setVersionCv] = useState(0);
  const [errores, setErrores] = useState<Errores>({});
  const [enviando, setEnviando] = useState(false);
  const [estado, setEstado] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  // Actualiza un campo y quita su error mientras el usuario escribe
  const cambiar = (campo: Campo) => (ev: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const valor = ev.target.value;
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  async function enviar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const encontrados = validar(datos, cv);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      setEstado({ tipo: 'error', texto: 'Revisa los campos marcados.' });
      return;
    }

    setEnviando(true);
    setEstado(null);
    try {
      const experiencia = datos.experiencia.trim();
      // Con CV la petición es multipart (FormData); la experiencia y el CV son opcionales: si están vacíos no se envían
      const formulario = new FormData();
      formulario.append('nombre', datos.nombre.trim());
      formulario.append('correo', datos.correo.trim());
      formulario.append('telefono', soloDigitos(datos.telefono));
      if (experiencia) formulario.append('experiencia', experiencia);
      if (cv) formulario.append('cv', cv);
      await api.post('/postulaciones', formulario);
      setDatos(VACIO);
      setCv(null);
      setVersionCv((v) => v + 1);
      setEstado({ tipo: 'ok', texto: '¡Postulación enviada! Revisaremos tu información y te contactaremos.' });
    } catch (e) {
      setEstado({ tipo: 'error', texto: mensajeError(e) });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="main-reg">
      <div className="form-container">
        <h2>Trabaja con nosotros</h2>
        <form onSubmit={enviar} noValidate>
          <label htmlFor="postular-nombre">Nombre:</label>
          <input
            type="text" id="postular-nombre" name="nombre" maxLength={100} autoComplete="name"
            value={datos.nombre} onChange={cambiar('nombre')}
            aria-invalid={!!errores.nombre} aria-describedby="postular-nombre-error"
          />
          <ErrorCampo id="postular-nombre-error" texto={errores.nombre} />

          <label htmlFor="postular-correo">Email:</label>
          <input
            type="email" id="postular-correo" name="correo" maxLength={120} autoComplete="email"
            value={datos.correo} onChange={cambiar('correo')}
            aria-invalid={!!errores.correo} aria-describedby="postular-correo-error"
          />
          <ErrorCampo id="postular-correo-error" texto={errores.correo} />

          <label htmlFor="postular-telefono">Teléfono:</label>
          <input
            type="tel" id="postular-telefono" name="telefono" maxLength={14} autoComplete="tel"
            value={datos.telefono} onChange={cambiar('telefono')}
            aria-invalid={!!errores.telefono} aria-describedby="postular-telefono-error"
          />
          <ErrorCampo id="postular-telefono-error" texto={errores.telefono} />

          <label htmlFor="postular-experiencia">Experiencia (opcional):</label>
          <textarea
            id="postular-experiencia" name="experiencia" rows={5} maxLength={1000}
            value={datos.experiencia} onChange={cambiar('experiencia')}
          />

          <label htmlFor="postular-cv">CV (opcional, PDF o Word de hasta {MAX_CV_MB} MB):</label>
          <input
            key={versionCv} type="file" id="postular-cv" name="cv" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(ev) => { setCv(ev.target.files?.[0] ?? null); setErrores((e) => ({ ...e, cv: undefined })); }}
            aria-invalid={!!errores.cv} aria-describedby="postular-cv-error"
          />
          <ErrorCampo id="postular-cv-error" texto={errores.cv} />

          <BotonEnviar cargando={enviando} textoCargando="Enviando…">Enviar postulación</BotonEnviar>
          <p
            className={`form-status ${estado ? (estado.tipo === 'ok' ? 'status-ok' : 'status-error') : ''}`}
            role="status" aria-live="polite"
          >
            {estado?.texto}
          </p>
        </form>
      </div>
    </div>
  );
}