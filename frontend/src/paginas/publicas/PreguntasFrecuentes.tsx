import { usarLista } from '../../hooks/usarLista';
import Mensajes from '../../componentes/Mensajes';

// Campos de cada pregunta que devuelve GET /preguntas-frecuentes (el público solo recibe las activas)
interface Pregunta {
  id: number;
  pregunta: string;
  respuesta: string;
  orden: number;
}

// El acordeón funciona solo con CSS (_faq.less): cada checkbox oculto abre o cierra su respuesta, sin JavaScript
export default function PreguntasFrecuentes() {
  const { datos, cargando, error } = usarLista<Pregunta>('/preguntas-frecuentes', { limite: 50 });

  // Se muestran de menor a mayor "orden"; si dos empatan, por id
  const preguntas = [...datos].sort((a, b) => a.orden - b.orden || a.id - b.id);

  return (
    <div className="faq-contenedor">
      <div className="faq-wrapper">
        <h1 style={{ textAlign: 'center', marginTop: 20, fontFamily: 'Roboto, sans-serif' }}>Preguntas Frecuentes</h1>

        <div style={{ textAlign: 'center' }}>
          {cargando && <p>Cargando preguntas...</p>}
          <Mensajes error={error} />
          {!cargando && !error && preguntas.length === 0 && <p>Todavía no hay preguntas publicadas.</p>}
        </div>

        {preguntas.map((p) => (
          <div key={p.id} className="faq-item">
            <input type="checkbox" id={`faq-${p.id}`} className="faq-toggle" />
            <label htmlFor={`faq-${p.id}`} className="faq-question">{p.pregunta}</label>
            <div className="faq-answer">
              <p>{p.respuesta}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}