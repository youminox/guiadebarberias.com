import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  SITE_NAME,
  SITE_URL,
  getAllBarberias,
  getAllCities,
} from "@/lib/barberias";

const PAGE_URL = "https://guiadebarberias.com/carlos-eden-lingan-borja/";

export const metadata: Metadata = {
  title: `Carlos Eden Lingan Borja (Charlie Lingan) — Titular de ${SITE_NAME}`,
  description: `Conoce la titularidad legal, dirección editorial y respaldo empresarial de CARLOS EDEN LINGAN BORJA (Charlie Lingan) al frente de ${SITE_NAME}, la guía y ranking de barberías del Perú.`,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: `Carlos Eden Lingan Borja (Charlie Lingan) | Propietario de ${SITE_NAME}`,
    description: `Página oficial de titularidad y transparencia E-E-A-T de CARLOS EDEN LINGAN BORJA en ${SITE_NAME}.`,
    url: PAGE_URL,
    siteName: SITE_NAME,
    locale: "es_PE",
    type: "profile",
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const totalBarberias = getAllBarberias().length;
  const totalCities = getAllCities().length;

  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${PAGE_URL}#profilepage`,
    url: PAGE_URL,
    name: `Carlos Eden Lingan Borja (Charlie Lingan) — Titular Oficial de ${SITE_NAME}`,
    description: `Declaración de propiedad, dirección editorial y contacto oficial de Carlos Eden Lingan Borja (Charlie Lingan) para ${SITE_NAME}.`,
    inLanguage: "es-PE",
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    mainEntity: {
      "@type": "Person",
      "@id": `${PAGE_URL}#person`,
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      jobTitle: `Fundador, Propietario Legal y Director Editorial de ${SITE_NAME}`,
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      knowsAbout: [
        "Barberías en el Perú",
        "Directorios locales y rankings verificados",
        "Cuidado masculino y herramientas de barbería",
        "Comercio electrónico y marcas digitales",
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />
      <Header />
      <main className="min-h-screen bg-slate-50 pb-20">
        {/* Top Editorial Banner — Variant 2 */}
        <section className="bg-slate-950 text-white border-b border-emerald-500/20">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <Breadcrumbs
              items={[
                { label: "Inicio", href: "/" },
                { label: "Carlos Eden Lingan Borja" },
              ]}
            />
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                Transparencia Editorial · E-E-A-T
              </span>
              <span className="inline-flex items-center rounded-full bg-amber-400/15 border border-amber-400/30 px-3 py-1 text-xs font-bold text-amber-300">
                {totalBarberias}+ barberías · {totalCities} ciudades del Perú
              </span>
            </div>
            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Carlos Eden Lingan Borja{" "}
              <span className="text-emerald-400">(Charlie Lingan)</span>
            </h1>
            <p className="mt-4 max-w-3xl text-base sm:text-lg text-slate-300 leading-relaxed">
              Propietario legal, fundador y director editorial responsable de{" "}
              <strong className="text-white">{SITE_NAME}</strong>, el ranking
              independiente de barberías peruanas por ciudad y distrito junto
              con nuestras guías técnicas de máquinas, trimmers y cuidado
              masculino.
            </p>
          </div>
        </section>

        {/* Variant 2: Asymmetric Sidebar + Editorial Narrative */}
        <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Left Column: Professional Credential & Contact Cards */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-emerald-400 text-xl font-black tracking-tight">
                    CL
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                      Titular Verificado
                    </p>
                    <p className="text-base font-extrabold text-slate-900 leading-snug">
                      CARLOS EDEN LINGAN BORJA
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      Conocido como Charlie Lingan
                    </p>
                  </div>
                </div>

                <dl className="mt-5 space-y-3.5 text-sm">
                  <div className="flex flex-col">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Rol en el portal
                    </dt>
                    <dd className="font-semibold text-slate-800">
                      Fundador, Propietario y Director Editorial
                    </dd>
                  </div>
                  <div className="flex flex-col">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Dominio oficial
                    </dt>
                    <dd className="font-semibold text-slate-800">
                      guiadebarberias.com
                    </dd>
                  </div>
                  <div className="flex flex-col">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Estándares de cumplimiento
                    </dt>
                    <dd className="font-semibold text-slate-800">
                      Google AdSense · Amazon Afiliados · Google E-E-A-T
                    </dd>
                  </div>
                  <div className="flex flex-col">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Correo oficial
                    </dt>
                    <dd>
                      <a
                        href="mailto:info@charlielingan.com"
                        className="font-extrabold text-emerald-700 hover:text-emerald-800 hover:underline break-all"
                      >
                        info@charlielingan.com
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Business Trajectory Credential Card (ZERO external links to brands) */}
              <div className="rounded-3xl border border-emerald-500/25 bg-slate-950 p-6 text-white shadow-sm">
                <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  Trayectoria Empresarial
                </span>
                <h2 className="mt-3 text-lg font-extrabold text-white leading-snug">
                  Respaldo empresarial detrás de GuíaDeBarberías.com: You Minox,
                  Venzzio y Proflimsa
                </h2>
                <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Además de dirigir este directorio de barberías en el Perú,
                  Charlie Lingan es emprendedor digital y constructor de marcas
                  consolidadas en comercio electrónico y consumo masivo. Su
                  recorrido empresarial abarca iniciativas reconocidas como{" "}
                  <strong className="text-white">You Minox</strong>,{" "}
                  <strong className="text-white">Venzzio</strong> y{" "}
                  <strong className="text-white">Proflimsa</strong>,
                  experiencia operativa que aporta rigor comercial, control de
                  calidad y visión real del mercado peruano al proyecto.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
                    You Minox
                  </span>
                  <span className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
                    Venzzio
                  </span>
                  <span className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
                    Proflimsa
                  </span>
                </div>
              </div>
            </aside>

            {/* Right Column: Bespoke Narrative Sections */}
            <div className="lg:col-span-8 space-y-6">
              {/* Section 1: Identity & Transparency */}
              <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Titularidad legal y dirección editorial de GuíaDeBarberías.com
                </h2>
                <div className="mt-4 space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  <p>
                    El portal informativo{" "}
                    <strong className="text-slate-900">{SITE_NAME}</strong> es
                    propiedad de{" "}
                    <strong className="text-slate-900">
                      CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
                    </strong>
                    , quien asume la función de fundador, propietario legal y
                    director editorial responsable de todos los rankings, fichas
                    por distrito y comparativas de equipamiento publicadas en
                    este dominio.
                  </p>
                  <p>
                    Esta declaración pública responde a nuestro compromiso con
                    la transparencia hacia los lectores peruanos y se alinea con
                    las políticas de publicación de{" "}
                    <strong className="text-slate-900">Google AdSense</strong>,
                    el{" "}
                    <strong className="text-slate-900">
                      Acuerdo Operativo de Amazon Afiliados
                    </strong>{" "}
                    (Amazon Associates Operating Agreement) y los criterios{" "}
                    <strong className="text-slate-900">E-E-A-T</strong> de
                    Google (experiencia, conocimiento especializado, autoridad y
                    confiabilidad). Cada reseña de máquina profesional o ficha
                    de barbería se edita bajo criterios verificables y sin
                    ocultar quién responde legalmente por la publicación.
                  </p>
                </div>
              </section>

              {/* Section 2: Niche Purpose */}
              <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Por qué creamos el ranking nacional de barberías del Perú por
                  ciudad y distrito
                </h2>
                <div className="mt-4 space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  <p>
                    Elegir una barbería confiable en Lima, Arequipa, Trujillo,
                    Cusco, Piura, Chiclayo o Huancayo solía implicar revisar
                    decenas de perfiles desactualizados sin conocer precios
                    referenciales ni especialidades reales en degradados,
                    perfilado de barba o corte a tijera. {SITE_NAME} nació
                    precisamente para ordenar esa búsqueda con datos claros y
                    comparables en más de {totalBarberias} locales distribuidos
                    en {totalCities} ciudades del país.
                  </p>
                  <p>
                    Junto al directorio geolocalizado y al asesor interactivo de
                    corte y barba, reunimos análisis técnicos de máquinas
                    clipper, trimmers de precisión, afeitadoras foil y tijeras
                    de barbería disponibles en Amazon. El objetivo práctico es
                    el mismo en cada sección: ofrecer datos honestos y criterio
                    claro para que tanto clientes exigentes como barberos
                    independientes ahorren tiempo y dinero en cada decisión.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/barberias-cerca-de-mi/"
                    className="inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white transition hover:bg-emerald-700"
                  >
                    Explorar barberías cerca de mí
                  </Link>
                  <Link
                    href="/herramientas/"
                    className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-800 transition hover:border-emerald-500 hover:text-emerald-700"
                  >
                    Ver análisis de herramientas
                  </Link>
                </div>
              </section>

              {/* Section 3: Single Dofollow External Link to charlielingan.com */}
              <section className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  El perfil profesional y proyectos digitales del fundador de
                  GuíaDeBarberías.com
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                  Si deseas conocer más sobre la trayectoria emprendedora, los
                  proyectos de comercio electrónico y las publicaciones sobre
                  crecimiento digital de{" "}
                  <a
                    href="https://charlielingan.com"
                    target="_blank"
                    rel="noopener"
                    className="font-extrabold text-emerald-700 underline decoration-emerald-500/60 underline-offset-4 hover:text-emerald-900"
                  >
                    Charlie Lingan
                  </a>
                  , puedes visitar su portal personal oficial, donde documenta
                  su trabajo construyendo negocios y medios especializados de
                  utilidad práctica para usuarios hispanohablantes.
                </p>
              </section>

              {/* Section 4: Direct Official Contact */}
              <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Canal directo para dueños de barberías, correcciones y
                  consultas en GuíaDeBarberías.com
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Valoramos la precisión de cada dirección, rango de precios y
                  reseña publicada. Si tienes dudas sobre nuestros criterios
                  editoriales, deseas sugerir una nueva barbería peruana,
                  solicitar una rectificación de datos de tu establecimiento o
                  plantear una consulta comercial, escribe directamente a
                  nuestro buzón oficial:
                </p>
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Correo electrónico oficial del titular
                    </p>
                    <a
                      href="mailto:info@charlielingan.com"
                      className="mt-1 inline-block text-lg sm:text-xl font-black text-emerald-700 hover:text-emerald-800 hover:underline break-all"
                    >
                      info@charlielingan.com
                    </a>
                  </div>
                  <Link
                    href="/aviso-legal/"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-800 transition hover:border-emerald-600 hover:text-emerald-700"
                  >
                    Leer Aviso Legal
                  </Link>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
