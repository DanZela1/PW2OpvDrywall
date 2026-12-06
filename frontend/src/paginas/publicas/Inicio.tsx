import { Link } from 'react-router-dom';

// Pantalla de inicio (/#/). Mismo contenido que index.html del sitio estático: quiénes somos, misión, visión y valores.
const VALORES = [
  ['Calidad y Profesionalismo', 'Ejecutamos cada proyecto con precisión, responsabilidad y atención al detalle.'],
  ['Integridad', 'Actuamos con honestidad y transparencia en todas nuestras relaciones comerciales y laborales.'],
  ['Respeto y Diversidad', 'Valoramos la multiculturalidad y el aporte único de nuestros trabajadores inmigrantes, promoviendo un ambiente inclusivo y digno.'],
  ['Trabajo en Equipo', 'Fomentamos la colaboración y el apoyo mutuo para lograr resultados superiores.'],
  ['Compromiso con el Crecimiento Humano', 'Creemos en ofrecer oportunidades reales de desarrollo profesional y personal, especialmente para quienes llegan al país buscando un mejor futuro.'],
  ['Seguridad', 'La protección y bienestar de nuestro equipo es una prioridad absoluta en cada obra.'],
  ['Perseverancia', 'Reconocemos y honramos la fuerza de quienes dejan su hogar para superarse; su determinación es parte esencial de nuestra identidad como empresa.'],
] as const;

const ACCESOS = [
  { a: '/cotizar', titulo: 'Pide tu cotización', texto: 'Cuéntanos tu proyecto y te respondemos pronto.' },
  { a: '/servicios', titulo: 'Nuestros servicios', texto: 'Instalación y acabado de drywall residencial y comercial.' },
  { a: '/consulta', titulo: 'Consulta tu proyecto', texto: 'Sigue el avance con tu código y tu correo.' },
  { a: '/fotos', titulo: 'Mira nuestro trabajo', texto: 'Galería de proyectos terminados.' },
] as const;

export default function Inicio() {
  return (
    <div className="inicio">
      <section className="hero" aria-labelledby="titulo-inicio">
        <div className="hero-content">
          <h1 id="titulo-inicio">OPV Drywall</h1>
          <p>Instalación y acabado profesional de drywall, con la calidad y la ética de trabajo de un equipo hondureño-canadiense.</p>
          <div className="acciones">
            <Link className="btn" to="/cotizar">Solicitar cotización</Link>
            <Link className="btn secundario" to="/servicios">Ver servicios</Link>
          </div>
        </div>
      </section>

      <section aria-label="Accesos rápidos" style={{ paddingBottom: 20 }}>
        <div className="container accesos">
          {ACCESOS.map((x) => (
            <Link key={x.a} to={x.a}>
              <h3>{x.titulo}</h3>
              <p>{x.texto}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="about-us" aria-labelledby="about-title">
        <div className="container">
          <h2 id="about-title" className="section-title">Quiénes somos</h2>

          <div className="mission-vision-card">
            <h3>QUIÉNES SOMOS</h3>
            <p>
              OPV Drywall es una empresa hondureño-canadiense especializada en instalación y acabado de drywall con más de
              15 años de experiencia en Canadá.
            </p>
            <p>
              Nuestro equipo está formado principalmente por talentosos trabajadores inmigrantes hondureños que llegaron con un
              sueño y hoy son el corazón y la fuerza de nuestra compañía. Trabajamos con pasión, disciplina y el compromiso de
              entregar siempre acabados impecables.
            </p>
          </div>

          <div className="mission-vision-card">
            <h3>MISIÓN</h3>
            <p>
              Brindar servicios de instalación y acabado de drywall con los más altos estándares de calidad en Canadá, impulsados
              por el compromiso, la ética de trabajo y la dedicación de nuestro equipo, incluyendo a los trabajadores inmigrantes
              hondureños que aportan su talento, disciplina y espíritu de superación.
              <br /><br />
              Nos enfocamos en entregar proyectos seguros, eficientes y duraderos, mientras generamos oportunidades laborales que
              transforman vidas y fortalecen a nuestras comunidades.
            </p>
          </div>

          <div className="mission-vision-card">
            <h3>VISIÓN</h3>
            <p>
              Convertirnos en una de las empresas de drywall más confiables y reconocidas en Canadá, destacando por la excelencia
              en nuestros acabados, la formación de mano de obra especializada y la integración exitosa de trabajadores inmigrantes.
              <br /><br />
              Aspiramos a ser un referente en calidad, responsabilidad social y crecimiento humano, construyendo no solo espacios
              sólidos, sino también futuros estables para quienes forman parte de nuestra familia laboral.
            </p>
          </div>

          <h3 className="values-title">Nuestros Valores</h3>
          <div className="values-grid">
            {VALORES.map(([titulo, texto], i) => (
              <div key={titulo} className="value-card">
                <span className="value-number">{i + 1}</span>
                <h4>{titulo}</h4>
                <p>{texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
