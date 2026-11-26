import { Link } from "react-router-dom";
import { PUBLIC_SOCIAL_CHANNEL_URL } from "../config/publicChannel.js";

const COHORT_LABEL = "DATOS SIMULADOS / COHORTE DE PRUEBA (n=60)";

export default function AboutPage() {
  return (
    <main className="content-shell">
      <section className="page-heading">
        <p className="eyebrow">Validador del Comercio · Defense Deck</p>
        <h1>Memo de valor · hipótesis 4:1–5:1</h1>
        <p className="intro">
          Cinco láminas para validar el problema, el flujo y la economía con
          una distribuidora; no son resultados medidos ni una promesa de ahorro.
        </p>
      </section>

      <section className="distribution-metrics" aria-labelledby="distribution-metrics-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Semana 16 · Transparencia del prototipo</p>
            <h2 id="distribution-metrics-heading">Métricas Honestas de Distribución</h2>
          </div>
        </div>
        <p className="metrics-honesty-note">
          Contadores de esta aplicación, no estadísticas verificadas de
          plataformas externas. No hay analítica ni conexión a Supabase
          configurada para atribución; no se han registrado eventos medidos.
        </p>
        <div className="distribution-metric-grid">
          <article className="distribution-metric-card">
            <h3>Alcance medido</h3>
            <p>0 reportes</p>
            <span>Sin fuente analítica conectada</span>
          </article>
          <article className="distribution-metric-card">
            <h3>Seguidores reportados</h3>
            <p>0 reportes</p>
            <span>Canal conectado; contador de seguidores no instrumentado</span>
          </article>
          <article className="distribution-metric-card">
            <h3>Clics atribuidos</h3>
            <p>0 registros</p>
            <span>Sin eventos de clic instrumentados</span>
          </article>
          <article className="distribution-metric-card">
            <h3>Capturas en Supabase</h3>
            <p>0 registros verificados</p>
            <span>Conexión y dashboard aún no confirmados</span>
          </article>
        </div>
        <div className="distribution-loop">
          <div>
            <p className="eyebrow">Ciclo de distribución</p>
            <p>
              Método demostrado en <Link to="/distribution">/distribution</Link>
              {" → "}
              {PUBLIC_SOCIAL_CHANNEL_URL ? (
                <a href={PUBLIC_SOCIAL_CHANNEL_URL} target="_blank" rel="noreferrer">
                  canal social público
                </a>
              ) : (
                <span>canal social: URL oficial pendiente</span>
              )}
              {" → "}
              <Link to="/waitlist">solicitud B2B en /waitlist</Link>
            </p>
          </div>
          <Link className="primary-action distribution-cta" to="/waitlist">
            Solicitar acceso B2B
          </Link>
        </div>
      </section>

      <p className="distribution-simulation-notice about-simulation-notice">
        {COHORT_LABEL}
      </p>
      <div className="memo-grid">
        <article className="memo-card">
          <h2>1 · Need</h2>
          <p>
            La hipótesis sintética n=1 sitúa el sangrado de <em>fiado</em> a
            siete días en tienditas establecidas y fondas, de viernes a viernes:
            $350–$500 MXN por ruta por semana, sustituyendo la estimación previa
            de $180. No es una cifra medida ni recuperada.
          </p>
        </article>
        <article className="memo-card">
          <h2>2 · Product</h2>
          <p>
            Flujo propuesto: sticker QR en mostrador para iniciar la sesión
            gratuita de WhatsApp de 24 horas; el preventista revisa remisión,
            monto y fecha y solicita confirmación asíncrona antes de compartir
            el resumen con el tendero. Puede confirmar hasta el jueves a las
            18:00. No es una integración activa.
          </p>
        </article>
        <article className="memo-card">
          <h2>3 · Users</h2>
          <p>
            Usuario operativo B2B: preventista (repartidor) + dueño de tiendita.
            Los puestos callejeros fijos como Doña Mari operan de contado y no
            son el foco de esta hipótesis de crédito.
          </p>
        </article>
        <article className="memo-card">
          <h2>4 · Price</h2>
          <p>
            $500 MXN por ruta activa al mes ($15,000 MXN por 30 rutas). La
            hipótesis de ROI es 4:1–5:1 frente a $2,000–$2,600 MXN mensuales de
            merma recuperable estimada y visitas de supervisor con referencia
            de $150 MXN. Supuestos por validar; no hay ahorro garantizado.
          </p>
        </article>
        <article className="memo-card memo-card--highlight">
          <h2>5 · Next step</h2>
          <p>
            Piloto manual “Wizard of Oz” de 1 ruta + 5 tienditas. Límite de
            fundador solo: 1 ruta piloto por semana; pausar altas con más de 3
            disputas abiertas o 5 recibos en cuarentena.
          </p>
        </article>
      </div>
      <p className="disclaimer">
        n=1 es una entrevista sintética. Las cifras de merma, ROI y precio son
        hipótesis; las cifras de demostración llevan etiqueta de simulación.
        No hay una sesión o integración de WhatsApp operativa confirmada.
      </p>
    </main>
  );
}
