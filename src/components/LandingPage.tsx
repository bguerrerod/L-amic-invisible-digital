import React, {useState} from 'react';
import {Gift, Heart, MapPin, WifiOff} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {CafeMasterMark} from './CafeMasterMark';
import {PWAInstallButton} from './PWAInstallButton';

export const LandingPage: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, isAndroid} = usePWAInstall();
  const [installTab, setInstallTab] = useState<'android' | 'ios'>(() => (isIOS ? 'ios' : 'android'));

  const platformHelpText = isInstalled
    ? 'Ja tens CafeMaster instal·lada en aquest dispositiu.'
    : isInstallable
      ? 'Llista per instal·lar-se al teu dispositiu en un sol toc.'
      : isIOS
        ? "A iPhone i iPad s'instal·la des de Safari amb «Afegir a la pantalla d'inici»."
        : isAndroid
          ? 'Instal·la-la directament al teu Android des del navegador, sense botigues.'
          : "Escaneja el codi QR des del mòbil o obre l'app directament al navegador.";

  return (
    <div className="min-h-dvh bg-[#0a0a0a] text-[#f5f5f5] flex flex-col">
      {/* 1. Capçalera mínima */}
      <header className="sticky top-0 z-40 border-b border-[#333333] bg-[#0a0a0a]/95 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-[#f5f5f5] whitespace-nowrap shrink-0 rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]"
          >
            <CafeMasterMark className="h-7 w-7 shrink-0" />
            <span>CafeMaster</span>
          </a>

          <a
            href="/app"
            className="inline-flex min-h-[44px] items-center px-3 text-sm font-medium text-[#f5f5f5] underline-offset-4 hover:underline whitespace-nowrap shrink-0 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]"
          >
            Obrir l&apos;app
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. Hero */}
        <section className="mx-auto max-w-5xl px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-14">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-semibold tracking-tight text-[#f5f5f5] sm:text-5xl [text-wrap:balance]">
              CafeMaster
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-[#a0a0a0] sm:text-xl">
              Les millors cafeteries d&apos;especialitat, a prop teu.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <PWAInstallButton variant="landing" locale="ca" appHref="/app" />
              <a
                href="/app"
                className="inline-flex min-h-[44px] items-center rounded-[8px] border border-[#333333] bg-[#161616] px-5 py-2.5 text-sm font-medium text-[#f5f5f5] transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] whitespace-nowrap"
              >
                Obrir en el navegador
              </a>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#a0a0a0]" role="status">
              {platformHelpText}
            </p>
          </div>
        </section>

        {/* 3. Visual de l'app (composició CSS + SVG, zero imatges externes) */}
        <section
          className="mx-auto max-w-5xl px-4 pb-14 sm:px-6 sm:pb-16"
          aria-label="Previsualització de CafeMaster"
        >
          <div className="overflow-hidden rounded-[12px] border border-[#333333] bg-[#161616]">
            {/* Barra superior simulada */}
            <div className="flex items-center justify-between border-b border-[#333333] bg-[#0a0a0a] px-4 py-3">
              <div className="flex items-center gap-2">
                <CafeMasterMark className="h-5 w-5" />
                <span className="text-sm font-semibold text-[#f5f5f5]">CafeMaster</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#a0a0a0]">
                <span>Explorar</span>
                <span aria-hidden="true">·</span>
                <span>Favorits</span>
              </div>
            </div>

            {/* Cos: mapa estilitzat + targeta d'exemple */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Mapa fosc estilitzat */}
              <div className="relative h-56 overflow-hidden border-b border-[#333333] bg-[#0a0a0a] md:col-span-7 md:h-72 md:border-b-0 md:border-r">
                <svg
                  viewBox="0 0 420 260"
                  className="h-full w-full"
                  role="img"
                  aria-label="Mapa estilitzat amb la ubicació de l'usuari i cafeteries properes"
                >
                  {/* Quadrícula de carrers */}
                  <g stroke="#1c1c1c" strokeWidth="1.5">
                    <line x1="0" y1="52" x2="420" y2="52" />
                    <line x1="0" y1="115" x2="420" y2="115" />
                    <line x1="0" y1="185" x2="420" y2="185" />
                    <line x1="75" y1="0" x2="75" y2="260" />
                    <line x1="175" y1="0" x2="175" y2="260" />
                    <line x1="275" y1="0" x2="275" y2="260" />
                    <line x1="355" y1="0" x2="355" y2="260" />
                    <line x1="25" y1="245" x2="395" y2="20" stroke="#242424" strokeWidth="2.5" />
                  </g>

                  {/* Radi de cerca de 500 m */}
                  <circle
                    cx="210"
                    cy="130"
                    r="86"
                    fill="#6c5ce7"
                    fillOpacity="0.08"
                    stroke="#6c5ce7"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />

                  {/* Posició de l'usuari */}
                  <circle cx="210" cy="130" r="11" fill="#6c5ce7" fillOpacity="0.25" />
                  <circle cx="210" cy="130" r="5.5" fill="#6c5ce7" stroke="#f5f5f5" strokeWidth="2" />

                  {/* Pins C-bean de cafeteries */}
                  <g transform="translate(152 84) scale(0.42)">
                    <path
                      d="M47.8 18.2A20 20 0 1 0 36.2 48.5L32 54.8L27.8 48.5A20 20 0 0 0 47.8 39.8L39.8 35.1A10.8 10.8 0 1 1 39.8 22.9L47.8 18.2Z"
                      fill="#6c5ce7"
                    />
                    <circle cx="32" cy="29" r="5" fill="#f5f5f5" />
                  </g>

                  <g transform="translate(245 72) scale(0.48)">
                    <path
                      d="M47.8 18.2A20 20 0 1 0 36.2 48.5L32 54.8L27.8 48.5A20 20 0 0 0 47.8 39.8L39.8 35.1A10.8 10.8 0 1 1 39.8 22.9L47.8 18.2Z"
                      fill="#6c5ce7"
                      stroke="#f5f5f5"
                      strokeWidth="2"
                    />
                    <circle cx="32" cy="29" r="5" fill="#f5f5f5" />
                  </g>

                  <g transform="translate(230 156) scale(0.42)">
                    <path
                      d="M47.8 18.2A20 20 0 1 0 36.2 48.5L32 54.8L27.8 48.5A20 20 0 0 0 47.8 39.8L39.8 35.1A10.8 10.8 0 1 1 39.8 22.9L47.8 18.2Z"
                      fill="#6c5ce7"
                    />
                    <circle cx="32" cy="29" r="5" fill="#0a0a0a" />
                  </g>
                </svg>

                <div className="absolute top-3 left-3 flex items-center gap-1 rounded-[6px] border border-[#333333] bg-[#161616] px-2.5 py-1 text-[11px] font-medium text-[#f5f5f5]">
                  <span className="text-[#6c5ce7]">500 m</span>
                  <span className="text-[#a0a0a0]">· 1 km · 2 km</span>
                </div>
              </div>

              {/* Targetes d'exemple dins la vista */}
              <div className="flex flex-col justify-center gap-3 p-4 sm:p-5 md:col-span-5">
                <div className="rounded-[8px] border border-[#6c5ce7] bg-[#0a0a0a] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#f5f5f5]">
                        Cafeteria d&apos;especialitat
                      </p>
                      <p className="mt-1 text-xs text-[#a0a0a0]">
                        A prop de la teva ubicació · 180 m
                      </p>
                    </div>
                    <Heart className="h-4 w-4 fill-[#6c5ce7] text-[#6c5ce7] shrink-0" aria-hidden="true" />
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="inline-block rounded-[4px] bg-[#6c5ce7] px-2 py-0.5 text-[11px] font-medium text-white">
                      Specialty Coffee
                    </span>
                  </div>
                </div>

                <div className="rounded-[8px] border border-[#333333] bg-[#0a0a0a] p-4">
                  <p className="text-sm font-semibold text-[#f5f5f5]">Torrador artesanal</p>
                  <p className="mt-1 text-xs text-[#a0a0a0]">
                    Disponible sense connexió · 340 m
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Tres característiques */}
        <section
          className="mx-auto max-w-5xl px-4 pb-14 sm:px-6 sm:pb-16"
          aria-labelledby="features-heading"
        >
          <h2 id="features-heading" className="text-xl font-semibold text-[#f5f5f5] sm:text-2xl">
            Pensada per trobar bon cafè sense complicacions
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <article className="rounded-[8px] border border-[#333333] bg-[#161616] p-5">
              <MapPin className="h-5 w-5 text-[#6c5ce7]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[#f5f5f5]">
                Cafeteries d&apos;especialitat a prop teu
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#a0a0a0]">
                Mapa fosc i geolocalització per veure en segons quines cafeteries tens en un radi de
                500 m, 1 km o 2 km.
              </p>
            </article>

            <article className="rounded-[8px] border border-[#333333] bg-[#161616] p-5">
              <WifiOff className="h-5 w-5 text-[#6c5ce7]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[#f5f5f5]">
                Funciona sense connexió
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#a0a0a0]">
                Les dades consultades i les teves cerques recents es guarden al dispositiu per poder
                consultar-les fins i tot sense cobertura.
              </p>
            </article>

            <article className="rounded-[8px] border border-[#333333] bg-[#161616] p-5">
              <Heart className="h-5 w-5 text-[#6c5ce7]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[#f5f5f5]">
                Els teus favorits, sempre a mà
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#a0a0a0]">
                Marca les cafeteries que més t&apos;agraden i escriu-hi les teves pròpies notes
                locals directament al telèfon.
              </p>
            </article>
          </div>
        </section>

        {/* 5. Com instal·lar-la (Android / iPhone) */}
        <section
          className="mx-auto max-w-5xl px-4 pb-14 sm:px-6 sm:pb-16"
          aria-labelledby="install-guide-heading"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2
              id="install-guide-heading"
              className="text-xl font-semibold text-[#f5f5f5] sm:text-2xl"
            >
              Com instal·lar-la
            </h2>

            {/* Pestanyes visibles en mòbil */}
            <div
              className="flex items-center gap-1 rounded-[8px] border border-[#333333] bg-[#161616] p-1 md:hidden"
              role="tablist"
              aria-label="Plataforma d'instal·lació"
            >
              <button
                type="button"
                role="tab"
                aria-selected={installTab === 'android'}
                onClick={() => setInstallTab('android')}
                className={`min-h-[40px] rounded-[6px] px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  installTab === 'android' ? 'bg-[#6c5ce7] text-white' : 'text-[#a0a0a0]'
                }`}
              >
                Android
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={installTab === 'ios'}
                onClick={() => setInstallTab('ios')}
                className={`min-h-[40px] rounded-[6px] px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  installTab === 'ios' ? 'bg-[#6c5ce7] text-white' : 'text-[#a0a0a0]'
                }`}
              >
                iPhone i iPad
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Columna Android */}
            <div
              className={`rounded-[8px] border border-[#333333] bg-[#161616] p-5 ${
                installTab === 'android' ? 'block' : 'hidden md:block'
              }`}
            >
              <h3 className="text-base font-semibold text-[#f5f5f5]">Android (Chrome)</h3>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#a0a0a0]">
                <li className="flex gap-2.5">
                  <span className="font-semibold text-[#6c5ce7] tabular-nums">1.</span>
                  <span>Prem el botó «Descarregar» d&apos;aquesta pàgina.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-semibold text-[#6c5ce7] tabular-nums">2.</span>
                  <span>
                    Si no apareix l&apos;avís, obre el menú ⋮ i toca «Instal·la l&apos;aplicació».
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-semibold text-[#6c5ce7] tabular-nums">3.</span>
                  <span>Confirma i obre CafeMaster directament des de la pantalla d&apos;inici.</span>
                </li>
              </ol>
            </div>

            {/* Columna iPhone / iPad */}
            <div
              className={`rounded-[8px] border border-[#333333] bg-[#161616] p-5 ${
                installTab === 'ios' ? 'block' : 'hidden md:block'
              }`}
            >
              <h3 className="text-base font-semibold text-[#f5f5f5]">iPhone i iPad (Safari)</h3>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#a0a0a0]">
                <li className="flex gap-2.5">
                  <span className="font-semibold text-[#6c5ce7] tabular-nums">1.</span>
                  <span>Obre aquesta pàgina amb el navegador Safari.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-semibold text-[#6c5ce7] tabular-nums">2.</span>
                  <span>Prem la icona Compartir a la barra del navegador.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-semibold text-[#6c5ce7] tabular-nums">3.</span>
                  <span>Tria «Afegir a la pantalla d&apos;inici» i confirma.</span>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* 6. Bloc de regal */}
        <section
          className="mx-auto max-w-5xl px-4 pb-16 sm:px-6"
          aria-labelledby="gift-dedication-heading"
        >
          <div className="rounded-[8px] border border-[#333333] bg-[#161616] p-6 sm:p-8">
            <div className="flex items-start gap-3.5">
              <Gift className="mt-0.5 h-6 w-6 shrink-0 text-[#6c5ce7]" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-[#a0a0a0]">
                  Un regal d&apos;amic invisible de Nadal
                </p>
                <h2
                  id="gift-dedication-heading"
                  className="mt-1.5 text-xl font-semibold text-[#f5f5f5] sm:text-2xl"
                >
                  De Biel Guerrero per a Joel Roig
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a0a0a0]">
                  Bon Nadal, Joel! Aquí tens una petita aplicació feta a mida per trobar bon cafè a
                  prop teu allà on siguis.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. Footer */}
      <footer className="border-t border-[#333333] bg-[#0a0a0a]">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-xs text-[#a0a0a0] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="font-medium text-[#f5f5f5]">Fet per Biel Guerrero per a Joel Roig</p>
            <p>
              La ubicació només s&apos;utilitza al teu dispositiu; les dades es guarden localment.
            </p>
          </div>
          <a
            href="https://github.com/bielguerrero/CafeMaster"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center text-xs font-medium text-[#f5f5f5] underline-offset-4 hover:underline whitespace-nowrap shrink-0 rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]"
          >
            Repositori a GitHub
          </a>
        </div>
      </footer>
    </div>
  );
};
