// ─────────────────────────────────────────────────────────────────────────────
// ALT SOM ER PERSONLIG FOR DETTE NETTSTEDET STÅR I DENNE FILEN.
// Lager du ditt eget nettsted fra denne malen, er det her du starter.
// Se docs/LAG-DITT-EGET.md for hele oppskriften.
// ─────────────────────────────────────────────────────────────────────────────

export const SITE = {
  title: 'Rune Røsten', // navnet øverst til venstre og i nettleserfanen
  author: 'Rune Røsten',
  description: 'Synspunkter, bokmeldinger og nyhetsbrev.',
  url: 'https://runerosten.no', // domenet ditt (brukes til lenker, sitemap og GitHub Pages)
  lang: 'nb',
  initial: 'R', // bokstaven i favikonet (ikonet i nettleserfanen)
  // Tynn sitatlinje under menyen på forsiden. Sett til null for å skjule den.
  // Eksempel: { quote: 'Yrkesveien til mannen som sitter foran meg er …', source: 'Morgenbladet' }
  tagline: null as { quote: string; source: string } | null,
  repo: 'https://github.com/runermm/runerosten.no' as string | null, // lenke til kildekoden i bunnen, eller null
  bokelskere: 'https://bokelskere.no/profil/rune' as string | null, // profilen boksamlingen er hentet fra, eller null
  email: 'kontakt@runerosten.no' as string | null, // kontaktadresse på Om-siden, eller null
  linkedin: 'https://www.linkedin.com/in/runerosten' as string | null, // LinkedIn-profil, eller null
};

// Nyhetsbrev via Kit (https://kit.com).
// Lag et skjema i Kit (Grow → Landing Pages & Forms) og skriv inn skjema-ID-en her.
export const NEWSLETTER = {
  kitFormId: '10182455',
  // Vises øverst når leseren kommer tilbake fra bekreftelsen (sett «https://dittdomene/?confirm» som
  // adressen etter bekreftelse i Kit).
  confirmMessage: 'Takk for at du følger meg! Nyhetsbrevet kommer hver fredag morgen. Hold ut!',
  // Tekstene i påmeldingsboksen. «etter» brukes rett under en artikkel eller bokmelding.
  // bevis: hvor mange som allerede får brevet (oppdater av og til, eller sett '' for å skjule).
  tekst: {
    tittel: 'Ett brev hver fredag morgen',
    ingress: 'Nye synspunkter, bokmeldinger og det jeg har lest og hørt på i uka som gikk.',
    etterTittel: 'Likte du dette?',
    etterIngress: 'Hver fredag morgen sender jeg nye tekster som denne, og det jeg har lest og hørt på i uka som gikk.',
    bevis: 'Over 100 lesere får det allerede. Gratis, og du melder deg av med ett klikk.',
  },
  // Lange tekster (minst så mange avsnitt) får også en liten påmelding midt i teksten. 0 = av.
  midtEtterAvsnitt: 10,
};

// Leseliste fra Readwise Reader: alt med taggen under.
// Nøkkelen settes som READWISE_TOKEN i .env (se README). Uten nøkkel vises eksempler.
// Ting med taggen «bok» vises som bøker, alt annet som artikler.
export const LESELISTE = {
  tag: 'leseliste',
  bookTag: 'bok',
};

// Podkaster til «På øret og på repeat», fra Readwise-taggen under. Tom = av.
export const PODKAST = {
  tag: 'podcast',
};

// Oppmøte «inne» (konserter, kino, foredrag …) fra Readwise-taggen under. Tom = av.
// Typen settes med en ekstra tagg i Readwise (konsert, kino, teater, foredrag), ellers «Arrangement».
export const OPPMOTE = {
  inneTag: 'oppmøte inne',
};

// Lyspære under tekstene: leserne trykker når en tekst fikk dem til å tenke, og tallet telles opp.
// Telleren er en gratis Cloudflare Worker (se cloudflare/lyspaere/README.md). Tom adresse = skjult.
export const LYSPAERE = {
  endpoint: 'https://lyspaere.lyspaere.workers.dev', // f.eks. 'https://lyspaere.dittnavn.workers.dev'
};

// Besøksstatistikk uten informasjonskapsler. Fyll inn ÉN av dem (tom = ingen teller).
// Kodene er ikke hemmelige: de står synlig i nettsidene.
// - Cloudflare Web Analytics: dash.cloudflare.com → Analytics & Logs → Web Analytics → Add a site → kopier «token».
// - GoatCounter: lag et nettsted på goatcounter.com og skriv inn kodenavnet (det før .goatcounter.com).
// - Plausible: legg til domenet på plausible.io og skriv inn domenet (f.eks. 'runerosten.no').
export const STATISTIKK = {
  cloudflareToken: '5e692749bf7d4b03b66c89a3e4a4f603',
  goatcounter: '',
  plausible: '',
};

// Kommentarer under synspunkt og bokmeldinger via Hyvor Talk (https://talk.hyvor.com).
// Lag et nettsted i Hyvor Talk-konsollen og skriv inn website-ID-en (et tall) her. Tom = ingen kommentarfelt.
// Innlogging (e-post, Google), språk og moderering stilles inn i konsollen, ikke her.
export const KOMMENTARER = {
  hyvorWebsiteId: '17004',
};

// Strava: innbyggingskoden for profilkortet («Share your Activities» på profilen på strava.com).
// Lim inn hele koden mellom backtickene, eller la den stå tom for å skjule kortet.
export const STRAVA = {
  profileEmbed: ``,
};

export const NAV = [
  { href: '/artikler/', label: 'Synspunkt' },
  { href: '/anmeldelser/', label: 'Bokmelding' },
  { href: '/bokhylle/', label: 'Boksamling' },
  { href: '/leseliste/', label: 'Leseliste' },
  { href: '/nyhetsbrev/', label: 'Nyhetsbrev' },
  { href: '/om/', label: 'Om' },
];
