import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Elsendu rekte de via labortablo!",
    lead: "Rulu vian elsendon apud OBS kaj tenu okulon sur la babilejo. Ensalutu per via Tokuly-konto por komenci.",
    start: "Ensaluti per via retumilo",
    starting: "Prepariĝas…",
    codeTitle: "Aprobu ĉi tiun kodon en via retumilo",
    codeLead:
      "Via retumilo malfermas la aproban paĝon de Tokuly. Se ĝi montras la saman kodon, premu “Aprobi”.",
    codeLabel: "Konfirma kodo",
    openAgain: "Malfermi la retumilon denove",
    copyLink: "Kopii ligilon",
    linkCopied: "Ligilo kopiita!",
    waiting: "Atendante vian aprobon…",
    expiresIn: "Eksvalidiĝas post {{minutes}} min",
    cancel: "Nuligi",
    denied: "La ensaluto estis rifuzita. Se vi komencis ĝin mem, provu denove.",
    expired: "La kodo eksvalidiĝis. Bonvolu komenci denove.",
    failed: "Ne eblis ensaluti. Kontrolu vian konekton kaj provu denove.",
    notRemembered:
      "La ŝlosilĉeno de ĉi tiu komputilo ne disponeblas, do vi devos ensaluti denove venontfoje.",
    safety: "Neniam kunhavigu la kodon. Nur via propra retumilo ensalutas vin.",
  },
  server: {
    title: "Kiu servilo?",
    lead: "Iu ajn povas ruli Tokuly-servilon. Enigu la adreson de la via (ekzemple tokuly.example).",
    label: "Adreso de servilo",
    submit: "Konekti al ĉi tiu servilo",
    checking: "Kontrolas la servilon…",
    change: "Ŝanĝi servilon",
    back: "Reen",
    invalid:
      "Tio ne aspektas kiel adreso. Enigu ĝin kiel tokuly.example aŭ https://tokuly.example.",
    insecure: "Nur https-serviloj povas esti uzataj. Kontrolu ke la adreso komenciĝas per https://.",
    unreachable:
      "Ne eblis atingi la servilon. Kontrolu ke la adreso estas de Tokuly-servilo kaj ke vi estas enrete.",
    notTokuly: "Ĉi tio ne ŝajnas esti Tokuly-servilo. Kontrolu la adreson.",
    notKept: "Ne eblis konservi la servilon. Rekomencu la apon kaj provu denove.",
  },
  views: {
    label: "Vidoj",
  },
  overlays: {
    urlHidden: "(kaŝita — premu montri por vidi ĝin)",
    previewLead:
      "Post konservado, ĉi tio montras la fenestraĵon ĝuste kiel OBS montros ĝin. Testaj avertoj aperas ĉi tie ankaŭ.",
    previewElsewhere:
      "La URL de ĉi tiu fenestraĵo montras aliloke ol la servilo kiun vi elektis, do ĝi ne estas montrata ĉi tie.",
  },
  account: {
    signOut: "Elsaluti",
    signedInAs: "Ensalutinta kiel {{name}}",
  },
  streams: {
    title: "Elsendoj",
    empty: "Ankoraŭ neniuj elsendoj. Komencu unu per “Krei elsendon”!",
    noChannelTitle: "Unue faru kanalon!",
    noChannelBody: "Vi elsendas de kanalo. Tio daŭras 30 sekundojn en la reto.",
    openWeb: "Fari unu en la reto",
    reload: "Ŝargi denove",
    pick: "Elektu elsendon maldekstre",
    pickLead: "Ĝia elsendŝlosilo, babilejo kaj rektaj nombroj aperos ĉi tie.",
  },
  monitor: {
    title: "Kion spektantoj ricevas",
    lead: "Ludata de la aŭdvida servilo same kiel spektantoj ludas ĝin. Kontrolu ke bildo kaj sono alvenas, kaj kiom malantaŭe ili estas.",
    connecting: "Atendante la bildon…",
    transport: "Ludado",
    webrtc: "Malalta latenteco (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Spektantoj spektas en malalta latenteco",
    viewersHls: "Spektantoj spektas per HLS",
  },
  archive: {
    title: "Arkivo",
    readyLead: "Spektu ĝin en la reto, kun la babilejo reludata apud ĝi.",
    watch: "Spekti la arkivon",
    none: 'Ĉi tiu elsendo ne havas arkivon ("Konservi arkivon" estis malŝaltita, aŭ nenio estis registrita).',
  },
  create: {
    title: "Krei elsendon",
    titleLabel: "Titolo",
    schedule: "Plani por poste",
    when: "Komenciĝas je",
    submit: "Krei elsendon",
    submitScheduled: "Plani elsendon",
  },
  edit: {
    audienceOnWeb: "Ĉi tiu spektantaro (rondo, proksimaj amikoj) estas ŝanĝata en la reto.",
  },
  publish: {
    methodLead: "Elsendu rekte de ĉi tiu apo, aŭ uzu OBS aŭ alian kodilon.",
    app: "De ĉi tiu apo",
    denied: "Aliro al fotilo kaj mikrofono estas malŝaltita. Kontrolu la privatecajn agordojn de via komputilo",
    unsupported: "Ĉi tiu sistemo ne povas elsendi de la apo. Uzu OBS aŭ alian kodilon",
    keepOpen:
      "Tenu ĉi tiun fenestron malfermita. Ŝanĝi al alia elsendo aŭ fermi la apon ĉesigas sendadon.",
  },
  stream: {
    goLive: "Ekelsendi",
    end: "Fini elsendon",
    endConfirm: "Ĉu fini la elsendon? Spektantoj estas sciigitaj, kaj ĝi ne povas esti daŭrigita.",
    cancel: "Nuligi elsendon",
    cancelConfirm: "Ĉu nuligi ĉi tiun elsendon? Ĝi forlasas la horaron.",
    openPage: "Malfermi la spektpaĝon en via retumilo",
  },
  stats: {
    label: "Ĝuste nun",
    viewers: "Spektas",
    peak: "Pinto",
    likes: "Ŝatoj",
    gifts: "Donacoj",
    giftCoins: "{{formatted}} moneroj",
    uptime: "Daŭro",
  },
  chat: {
    slowMode: "Malrapida reĝimo",
    unpin: "Malalpingli",
    unpinned: "Malalpinglita",
  },
  confirm: {
    yes: "Jes",
    no: "Ne nun",
  },
} satisfies Strings<typeof ja>;