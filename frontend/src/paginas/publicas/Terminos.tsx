// Términos y condiciones (/#/terminos). La política de privacidad está en Privacidad.tsx (/#/privacidad). Mismo texto que terminosYcondiciones.html del sitio estático.
const SECCIONES: ReadonlyArray<readonly [string, string]> = [
  ['1. Uso del Sitio Web', 'El contenido disponible en este sitio es únicamente para fines informativos y promocionales. Usted acepta no utilizar este sitio para actividades ilícitas, fraudulentas o que afecten el funcionamiento adecuado de la plataforma.'],
  ['2. Propiedad Intelectual', 'Todos los textos, logotipos, imágenes, diseños, fotografías y contenido publicado en este sitio son propiedad de OPV Drywall, salvo que se indique lo contrario. Queda estrictamente prohibida su reproducción, distribución o modificación sin autorización escrita de la empresa.'],
  ['3. Información de Servicios', 'OPV Drywall se reserva el derecho de modificar, actualizar o eliminar información relacionada con los servicios ofrecidos sin previo aviso. La información publicada en el sitio no constituye un contrato ni una garantía de servicio hasta que exista un acuerdo formal por escrito.'],
  ['4. Cotizaciones y Contratos', 'Las cotizaciones solicitadas a través de formularios, correo electrónico o contacto directo son estimaciones preliminares. Un proyecto solo será considerado confirmado cuando ambas partes firmen un contrato o acuerdo de servicio oficial.'],
  ['5. Limitación de Responsabilidad', 'OPV Drywall no se hace responsable por interrupciones temporales del sitio web, errores en la información proporcionada debido a actualizaciones en curso, ni por daños indirectos causados por el uso o mal uso del sitio web. El uso del sitio corre bajo la responsabilidad del usuario.'],
  ['6. Protección de Datos', 'Toda información personal proporcionada por el usuario será utilizada únicamente para fines administrativos, operativos o de contacto relacionado con los servicios solicitados. OPV Drywall no comparte ni vende información personal a terceros sin consentimiento, excepto cuando sea requerido por la ley canadiense. Los detalles están en nuestra Política de Privacidad.'],
  ['7. Enlaces Externos', 'Este sitio puede contener enlaces a páginas externas. OPV Drywall no controla, respalda ni se hace responsable del contenido o funcionamiento de dichos sitios.'],
  ['8. Modificaciones a los Términos', 'OPV Drywall puede actualizar estos Términos y Condiciones en cualquier momento. El uso continuo del sitio después de los cambios implica la aceptación de las nuevas condiciones.'],
  ['9. Ley Aplicable', 'Estos Términos y Condiciones se rigen por las leyes de la provincia de Ontario, Canadá, y cualquier disputa será atendida bajo dicha jurisdicción.'],
  ['10. Contacto', 'Para preguntas relacionadas con los Términos y Condiciones, puede contactarnos a través de: opvdrywall@gmail.com — London, Ontario, Canadá.'],
];

export default function Terminos() {
  return (
    <>
      <section className="hero_terminos">
        <h1>Términos y Condiciones</h1>
        <p>Última actualización: 2025</p>
      </section>

      <div className="cuerpo_terminos_condiciones">
        <p>
          Bienvenido al sitio web de OPV Drywall. Al acceder y utilizar este sitio, usted acepta cumplir con los siguientes
          Términos y Condiciones. Le recomendamos leer este documento cuidadosamente antes de utilizar nuestros servicios o
          interactuar con nuestra plataforma digital.
        </p>
        {SECCIONES.map(([titulo, texto]) => (
          <div key={titulo}>
            <h2>{titulo}</h2>
            <p>{texto}</p>
          </div>
        ))}
      </div>
    </>
  );
}
