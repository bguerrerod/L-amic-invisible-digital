import React, {useState} from 'react';
import {ArrowUpRight, Gift, Heart, MapPin, WifiOff} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {CafeMasterMark} from './CafeMasterMark';
import {CosmicStarfield} from './CosmicStarfield';
import {PWAInstallButton} from './PWAInstallButton';
import {buttonVariants} from './ui/button';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from './ui/card';
import {Tabs, TabsContent, TabsList, TabsTrigger} from './ui/tabs';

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
    <div className="relative min-h-dvh bg-[#0a0a0a] text-[#f5f5f5] flex flex-col">
      {/* Procedural cosmic starfield with mouse-driven parallax */}
      <CosmicStarfield />

      {/* 1. Capçalera mínima */}
      <header className="sticky top-0 z-40 border-b border-[#262626] bg-[#0a0a0a]/85 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-4 sm:px-6">
          <a
            href="/"
            className="inline-flex items-center gap-2.5 text-base font-black tracking-[-0.02em] text-[#f5f5f5] whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]"
          >
            <CafeMasterMark className="h-7 w-7 shrink-0" accentColor="#6c5ce7" />
            <span>CafeMaster</span>
          </a>

          <a
            href="/app"
            className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-semibold text-[#f5f5f5] transition-colors duration-150 hover:text-[#a29bfe] whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]"
          >
            <span>Obrir l&apos;app</span>
            <ArrowUpRight className="h-4 w-4 text-[#a29bfe]" aria-hidden="true" />
          </a>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* 2. Hero */}
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 md:py-24">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-9">
              <p className="text-sm font-semibold text-[#a29bfe]">
                Un regal d&apos;amic invisible de Nadal · De Biel Guerrero per a Joel Roig
              </p>
              <h1 className="mt-3 text-4xl font-black tracking-[-0.02em] text-[#f5f5f5] sm:text-6xl [text-wrap:balance]">
                CafeMaster
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-[1.7] text-[#a0a0a0] sm:text-xl">
                Les millors cafeteries d&apos;especialitat, a prop teu, fins i tot sense connexió.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <PWAInstallButton
                  variant="landing"
                  locale="ca"
                  theme="cosmos"
                  appHref="/app"
                />
                <a
                  href="/app"
                  className={buttonVariants({variant: 'outline'})}
                >
                  Obrir en el navegador
                </a>
              </div>

              <p className="mt-4 text-xs leading-[1.7] text-[#a0a0a0]" role="status">
                {platformHelpText}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Visual real / composició de l'app */}
        <section
          className="mx-auto max-w-5xl px-4 py-16 pt-0 sm:px-6"
          aria-label="Previsualització de CafeMaster"
        >
          <Card className="overflow-hidden border-[#2e2e2e] bg-[#161616] shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
            <div className="flex items-center justify-between border-b border-[#262626] bg-[#0a0a0a] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <CafeMasterMark className="h-5 w-5" accentColor="#6c5ce7" />
                <span className="text-sm font-bold tracking-[-0.02em] text-[#f5f5f5]">
                  CafeMaster
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#a0a0a0]">
                <span className="text-[#f5f5f5]">Explorar</span>
                <span aria-hidden="true">·</span>
                <span>Especialitat</span>
                <span aria-hidden="true">·</span>
                <span>Favorits</span>
              </div>
            </div>

            <div className="grid grid-cols-12">
              {/* Mapa fosc estilitzat */}
              <div className="relative col-span-12 h-60 overflow-hidden border-b border-[#262626] bg-[#0a0a0a] md:col-span-7 md:h-80 md:border-b-0 md:border-r">
                <svg
                  viewBox="0 0 420 260"
                  className="h-full w-full"
                  role="img"
                  aria-label="Mapa fosc estilitzat amb cafeteries d'especialitat properes"
                >
                  <g stroke="#1b1b1b" strokeWidth="1.4">
                    <line x1="0" y1="54" x2="420" y2="54" />
                    <line x1="0" y1="118" x2="420" y2="118" />
                    <line x1="0" y1="190" x2="420" y2="190" />
                    <line x1="78" y1="0" x2="78" y2="260" />
                    <line x1="178" y1="0" x2="178" y2="260" />
                    <line x1="278" y1="0" x2="278" y2="260" />
                    <line x1="358" y1="0" x2="358" y2="260" />
                    <line x1="24" y1="245" x2="396" y2="18" stroke="#242424" strokeWidth="2.4" />
                  </g>

                  <circle
                    cx="210"
                    cy="132"
                    r="86"
                    fill="#6c5ce7"
                    fillOpacity="0.06"
                    stroke="#6c5ce7"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />

                  <circle cx="210" cy="132" r="11" fill="#6c5ce7" fillOpacity="0.24" />
                  <circle cx="210" cy="132" r="5" fill="#6c5ce7" stroke="#f5f5f5" strokeWidth="2" />

                  <g transform="translate(148 82) scale(0.45)">
                    <path
                      d="M47.8 18.2A20 20 0 1 0 36.2 48.5L32 54.8L27.8 48.5A20 20 0 0 0 47.8 39.8L39.8 35.1A10.8 10.8 0 1 1 39.8 22.9L47.8 18.2Z"
                      fill="#6c5ce7"
                    />
                    <circle cx="32" cy="29" r="5" fill="#0a0a0a" />
                  </g>

                  <g transform="translate(248 70) scale(0.5)">
                    <path
                      d="M47.8 18.2A20 20 0 1 0 36.2 48.5L32 54.8L27.8 48.5A20 20 0 0 0 47.8 39.8L39.8 35.1A10.8 10.8 0 1 1 39.8 22.9L47.8 18.2Z"
                      fill="#6c5ce7"
                      stroke="#f5f5f5"
                      strokeWidth="2"
                    />
                    <circle cx="32" cy="29" r="5" fill="#f5f5f5" />
                  </g>

                  <g transform="translate(230 156) scale(0.45)">
                    <path
                      d="M47.8 18.2A20 20 0 1 0 36.2 48.5L32 54.8L27.8 48.5A20 20 0 0 0 47.8 39.8L39.8 35.1A10.8 10.8 0 1 1 39.8 22.9L47.8 18.2Z"
                      fill="#6c5ce7"
                    />
                    <circle cx="32" cy="29" r="5" fill="#0a0a0a" />
                  </g>
                </svg>

                <div className="absolute top-3.5 left-3.5 flex items-center gap-2 rounded-xl border border-[#2e2e2e] bg-[#161616]/95 px-3 py-1.5 text-xs font-medium text-[#a0a0a0]">
                  <span className="font-semibold text-[#a29bfe]">500 m</span>
                  <span aria-hidden="true">·</span>
                  <span>1 km</span>
                  <span aria-hidden="true">·</span>
                  <span>2 km</span>
                </div>
              </div>

              {/* Panell il·lustratiu lateral */}
              <div className="col-span-12 flex flex-col justify-center gap-4 p-5 md:col-span-5 md:p-6">
                <div className="rounded-xl border border-[#6c5ce7]/55 bg-[#0a0a0a] p-4 transition-all duration-150 ease-out hover:scale-[1.01]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold tracking-[-0.02em] text-[#f5f5f5]">
                        Cafeteria d&apos;especialitat
                      </p>
                      <p className="mt-1 text-xs text-[#a0a0a0]">
                        Torrat artesanal · A prop teu
                      </p>
                    </div>
                    <Heart
                      className="h-4 w-4 fill-[#6c5ce7] text-[#6c5ce7] shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-[#a29bfe]">
                    Disponible sense connexió
                  </p>
                </div>

                <div className="rounded-xl border border-[#262626] bg-[#0a0a0a] p-4 transition-all duration-150 ease-out hover:scale-[1.01]">
                  <p className="text-sm font-bold tracking-[-0.02em] text-[#f5f5f5]">
                    Torrador de barri
                  </p>
                  <p className="mt-1 text-xs text-[#a0a0a0]">
                    Notes locals desades al dispositiu
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* 4. Tres característiques (Què? Per què? Com?) */}
        <section
          className="mx-auto max-w-5xl px-4 py-16 sm:px-6"
          aria-labelledby="features-heading"
        >
          <div className="max-w-2xl">
            <h2
              id="features-heading"
              className="text-2xl font-black tracking-[-0.02em] text-[#f5f5f5] sm:text-3xl"
            >
              Pensada per trobar bon cafè sense soroll
            </h2>
            <p className="mt-3 text-base leading-[1.7] text-[#a0a0a0]">
              Tres peces essencials perquè cada sortida a prendre cafè sigui directa i còmoda.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-12 gap-6">
            <Card className="col-span-12 md:col-span-4 hover:scale-[1.01] hover:border-[#6c5ce7]/55">
              <CardHeader>
                <MapPin className="h-5 w-5 text-[#a29bfe]" aria-hidden="true" />
                <CardTitle className="pt-2">Cafeteries d&apos;especialitat a prop teu</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-[1.7] text-[#a0a0a0]">
                <p>
                  <strong className="font-semibold text-[#f5f5f5]">Què:</strong> Mapa fosc amb
                  radi configurable de 500 m, 1 km o 2 km.
                </p>
                <p>
                  <strong className="font-semibold text-[#f5f5f5]">Per què:</strong> Per localitzar
                  cafè de qualitat a peu sense mapes sobrecarregats.
                </p>
                <p>
                  <strong className="font-semibold text-[#f5f5f5]">Com:</strong> Geolocalització
                  al navegador i dades obertes ordenades per distància.
                </p>
              </CardContent>
            </Card>

            <Card className="col-span-12 md:col-span-4 hover:scale-[1.01] hover:border-[#6c5ce7]/55">
              <CardHeader>
                <WifiOff className="h-5 w-5 text-[#a29bfe]" aria-hidden="true" />
                <CardTitle className="pt-2">Funciona sense connexió</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-[1.7] text-[#a0a0a0]">
                <p>
                  <strong className="font-semibold text-[#f5f5f5]">Què:</strong> Accés a
                  l&apos;aplicació i a les darreres cafeteries consultades sense xarxa.
                </p>
                <p>
                  <strong className="font-semibold text-[#f5f5f5]">Per què:</strong> Per no quedar
                  penjat quan passeges, viatges o entres a locals sense cobertura.
                </p>
                <p>
                  <strong className="font-semibold text-[#f5f5f5]">Com:</strong> Service Worker i
                  emmagatzematge local al teu propi dispositiu.
                </p>
              </CardContent>
            </Card>

            <Card className="col-span-12 md:col-span-4 hover:scale-[1.01] hover:border-[#6c5ce7]/55">
              <CardHeader>
                <Heart className="h-5 w-5 text-[#a29bfe]" aria-hidden="true" />
                <CardTitle className="pt-2">Els teus favorits, sempre a mà</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-[1.7] text-[#a0a0a0]">
                <p>
                  <strong className="font-semibold text-[#f5f5f5]">Què:</strong> Llista pròpia de
                  cafeteries preferides i notes personals.
                </p>
                <p>
                  <strong className="font-semibold text-[#f5f5f5]">Per què:</strong> Per recordar
                  on tornaries demà pel seu espresso o filtre.
                </p>
                <p>
                  <strong className="font-semibold text-[#f5f5f5]">Com:</strong> Desat instantani
                  en local, sense comptes ni contrasenyes.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 5. Com instal·lar-la (Shadcn Tabs + Cards) */}
        <section
          className="mx-auto max-w-5xl px-4 py-16 sm:px-6"
          aria-labelledby="install-guide-heading"
        >
          <div className="max-w-2xl">
            <h2
              id="install-guide-heading"
              className="text-2xl font-black tracking-[-0.02em] text-[#f5f5f5] sm:text-3xl"
            >
              Com instal·lar-la
            </h2>
            <p className="mt-3 text-base leading-[1.7] text-[#a0a0a0]">
              S&apos;instal·la directament des del navegador en tres passos, sense botigues
              d&apos;aplicacions.
            </p>
          </div>

          {/* Vista mòbil amb pestanyes Shadcn */}
          <div className="mt-8 md:hidden">
            <Tabs value={installTab} onValueChange={(v) => setInstallTab(v as 'android' | 'ios')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="android">Android</TabsTrigger>
                <TabsTrigger value="ios">iPhone i iPad</TabsTrigger>
              </TabsList>

              <TabsContent value="android" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Android (Chrome)</CardTitle>
                    <CardDescription>Instal·lació directa com a aplicació web.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-3 text-sm leading-[1.7] text-[#a0a0a0]">
                      <li className="flex gap-2.5">
                        <span className="font-bold text-[#a29bfe]">1.</span>
                        <span>Prem el botó «Descarregar» d&apos;aquesta pàgina.</span>
                      </li>
                      <li className="flex gap-2.5">
                        <span className="font-bold text-[#a29bfe]">2.</span>
                        <span>
                          Si no s&apos;obre l&apos;avís, toca el menú ⋮ → «Instal·la
                          l&apos;aplicació».
                        </span>
                      </li>
                      <li className="flex gap-2.5">
                        <span className="font-bold text-[#a29bfe]">3.</span>
                        <span>Obre CafeMaster des de la teva pantalla d&apos;inici.</span>
                      </li>
                    </ol>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="ios" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>iPhone i iPad (Safari)</CardTitle>
                    <CardDescription>Disponible a iOS i iPadOS des de Safari.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-3 text-sm leading-[1.7] text-[#a0a0a0]">
                      <li className="flex gap-2.5">
                        <span className="font-bold text-[#a29bfe]">1.</span>
                        <span>Obre aquesta pàgina amb el navegador Safari.</span>
                      </li>
                      <li className="flex gap-2.5">
                        <span className="font-bold text-[#a29bfe]">2.</span>
                        <span>Prem la icona Compartir a la barra del navegador.</span>
                      </li>
                      <li className="flex gap-2.5">
                        <span className="font-bold text-[#a29bfe]">3.</span>
                        <span>Tria «Afegir a la pantalla d&apos;inici» i confirma.</span>
                      </li>
                    </ol>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Vista escriptori en 2 columnes de la graella 12-col */}
          <div className="mt-8 hidden grid-cols-12 gap-6 md:grid">
            <Card className="col-span-6 hover:scale-[1.01] hover:border-[#6c5ce7]/55">
              <CardHeader>
                <CardTitle>Android (Chrome)</CardTitle>
                <CardDescription>Instal·lació directa com a aplicació web.</CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 text-sm leading-[1.7] text-[#a0a0a0]">
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#a29bfe]">1.</span>
                    <span>Prem el botó «Descarregar» d&apos;aquesta pàgina.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#a29bfe]">2.</span>
                    <span>
                      Si no apareix l&apos;avís, obre el menú ⋮ i toca «Instal·la
                      l&apos;aplicació».
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#a29bfe]">3.</span>
                    <span>Confirma i obre CafeMaster des de la pantalla d&apos;inici.</span>
                  </li>
                </ol>
              </CardContent>
            </Card>

            <Card className="col-span-6 hover:scale-[1.01] hover:border-[#6c5ce7]/55">
              <CardHeader>
                <CardTitle>iPhone i iPad (Safari)</CardTitle>
                <CardDescription>Disponible a iOS i iPadOS des de Safari.</CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 text-sm leading-[1.7] text-[#a0a0a0]">
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#a29bfe]">1.</span>
                    <span>Obre aquesta pàgina amb el navegador Safari.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#a29bfe]">2.</span>
                    <span>Prem la icona Compartir a la barra del navegador.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#a29bfe]">3.</span>
                    <span>Tria «Afegir a la pantalla d&apos;inici» i confirma.</span>
                  </li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 6. Bloc de regal */}
        <section
          className="mx-auto max-w-5xl px-4 py-16 pt-0 sm:px-6"
          aria-labelledby="gift-dedication-heading"
        >
          <Card className="border-[#6c5ce7]/45 bg-[#161616] p-6 sm:p-8 hover:scale-[1.01]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#6c5ce7]/40 bg-[#0a0a0a]">
                <Gift className="h-5 w-5 text-[#a29bfe]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#a29bfe]">
                  Un regal d&apos;amic invisible de Nadal
                </p>
                <h2
                  id="gift-dedication-heading"
                  className="mt-1.5 text-2xl font-black tracking-[-0.02em] text-[#f5f5f5]"
                >
                  De Biel Guerrero per a Joel Roig
                </h2>
                <p className="mt-2.5 max-w-2xl text-sm leading-[1.7] text-[#a0a0a0]">
                  Bon Nadal, Joel! Aquí tens una petita aplicació feta a mida per descobrir bon cafè
                  allà on vagis.
                </p>
              </div>
            </div>
          </Card>
        </section>
      </main>

      {/* 7. Footer */}
      <footer className="relative z-10 border-t border-[#262626] bg-[#0a0a0a]/90">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-10 text-xs leading-[1.7] text-[#a0a0a0] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="font-semibold text-[#f5f5f5]">Fet per Biel Guerrero per a Joel Roig</p>
            <p>
              La ubicació només s&apos;utilitza al teu dispositiu; les dades es guarden localment.
            </p>
          </div>
          <a
            href="https://github.com/bielguerrero/CafeMaster"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#f5f5f5] transition-colors duration-150 hover:text-[#a29bfe] whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]"
          >
            <span>Repositori a GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#a29bfe]" aria-hidden="true" />
          </a>
        </div>
      </footer>
    </div>
  );
};
