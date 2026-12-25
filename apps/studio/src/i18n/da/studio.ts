import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Gå live fra din computer!",
    lead: "Kør din stream ved siden af OBS, og hold øje med chatten. Log ind med din Tokuly-konto for at begynde.",
    start: "Log ind med din browser",
    starting: "Gør klar…",
    codeTitle: "Godkend denne kode i din browser",
    codeLead:
      "Din browser åbner Tokulys godkendelsesside. Hvis den viser den samme kode, skal du trykke på “Godkend”.",
    codeLabel: "Bekræftelseskode",
    openAgain: "Åbn browseren igen",
    copyLink: "Kopiér link",
    linkCopied: "Linket er kopieret!",
    waiting: "Venter på din godkendelse…",
    expiresIn: "Udløber om {{minutes}} min",
    cancel: "Annuller",
    denied: "Log ind blev afvist. Hvis du selv startede det, kan du prøve igen.",
    expired: "Koden er udløbet. Start venligst igen.",
    failed: "Kunne ikke logge ind. Tjek din forbindelse, og prøv igen.",
    notRemembered:
      "Denne computers nøglering er ikke tilgængelig, så du skal logge ind igen næste gang.",
    safety: "Del aldrig koden. Det er kun din egen browser, der logger dig ind.",
  },
  server: {
    title: "Hvilken server?",
    lead: "Alle kan køre en Tokuly-server. Indtast adressen på din (for eksempel tokuly.example).",
    label: "Serveradresse",
    submit: "Forbind til denne server",
    checking: "Tjekker serveren…",
    change: "Skift server",
    back: "Tilbage",
    invalid:
      "Det ligner ikke en adresse. Indtast den som tokuly.example eller https://tokuly.example.",
    insecure: "Der kan kun bruges https-servere. Tjek, at adressen starter med https://.",
    unreachable:
      "Kunne ikke nå serveren. Tjek, at adressen tilhører en Tokuly-server, og at du er online.",
    notTokuly: "Dette ser ikke ud til at være en Tokuly-server. Tjek adressen.",
    notKept: "Kunne ikke gemme serveren. Genstart appen, og prøv igen.",
  },
  views: {
    label: "Visninger",
  },
  overlays: {
    urlHidden: "(skjult — tryk vis for at se den)",
    previewLead:
      "Når den er gemt, viser dette widgettet præcis, som OBS vil vise det. Testalarmer vises også her.",
    previewElsewhere:
      "Denne widgets URL peger et andet sted hen end den server, du valgte, så den vises ikke her.",
  },
  account: {
    signOut: "Log ud",
    signedInAs: "Logget ind som {{name}}",
  },
  streams: {
    title: "Streams",
    empty: "Ingen streams endnu. Start en med “Opret stream”!",
    noChannelTitle: "Opret en kanal først!",
    noChannelBody: "Du går live fra en kanal. Det tager 30 sekunder på web.",
    openWeb: "Opret en på web",
    reload: "Indlæs igen",
    pick: "Vælg en stream til venstre",
    pickLead: "Dens streamnøgle, chat og live-tal vises her.",
  },
  monitor: {
    title: "Det, seerne får",
    lead: "Afspilles fra medieserveren, som seerne afspiller det. Tjek, at billede og lyd kommer frem, og hvor langt bagud de er.",
    connecting: "Venter på billedet…",
    transport: "Afspilning",
    webrtc: "Lav latens (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Seerne ser med lav latens",
    viewersHls: "Seerne ser via HLS",
  },
  archive: {
    title: "Arkiv",
    readyLead: "Se det på web, med chatten genafspillet ved siden af.",
    watch: "Se arkivet",
    none: 'Denne stream har intet arkiv ("Gem et arkiv" var slået fra, eller der blev ikke optaget noget).',
  },
  create: {
    title: "Opret stream",
    titleLabel: "Titel",
    schedule: "Planlæg til senere",
    when: "Starter kl.",
    submit: "Opret stream",
    submitScheduled: "Planlæg stream",
  },
  edit: {
    audienceOnWeb: "Dette publikum (en kreds, nære venner) ændres på web.",
  },
  publish: {
    methodLead: "Gå live direkte fra denne app, eller brug OBS eller en anden encoder.",
    app: "Fra denne app",
    denied: "Adgang til kamera og mikrofon er slået fra. Tjek din computers privatlivsindstillinger",
    unsupported: "Dette system kan ikke sende fra appen. Brug OBS eller en anden encoder",
    keepOpen:
      "Hold dette vindue åbent. Skifter du til en anden stream eller lukker appen, stopper afsendelsen.",
  },
  stream: {
    goLive: "Gå live",
    end: "Afslut stream",
    endConfirm: "Afslut streamen? Seerne får besked, og den kan ikke genoptages.",
    cancel: "Annuller stream",
    cancelConfirm: "Annuller denne stream? Den fjernes fra planen.",
    openPage: "Åbn se-siden i din browser",
  },
  stats: {
    label: "Lige nu",
    viewers: "Ser med",
    peak: "Højeste",
    likes: "Synes godt om",
    gifts: "Gaver",
    giftCoins: "{{formatted}} mønter",
    uptime: "Sendetid",
  },
  chat: {
    slowMode: "Langsom tilstand",
    unpin: "Fjern fastgørelse",
    unpinned: "Fastgørelse fjernet",
  },
  confirm: {
    yes: "Ja",
    no: "Ikke nu",
  },
} satisfies Strings<typeof ja>;
