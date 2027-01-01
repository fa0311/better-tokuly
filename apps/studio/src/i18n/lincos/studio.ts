import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** Scrinia propria studii scriptorii. Quod cum studio web dividit est in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "I vivus ex scriptorio tuo!",
    lead: "Curre fluxum tuum iuxta OBS et oculum in colloquio tene. Intra cum conto tuo Tokuly ut incipias.",
    start: "Intra cum navigatore tuo",
    starting: "Paratur…",
    codeTitle: "Approba hunc codicem in navigatore tuo",
    codeLead:
      "Navigator tuus paginam approbationis Tokuly aperit. Si eundem codicem ostendit, preme “Approba”.",
    codeLabel: "Codex confirmationis",
    openAgain: "Iterum aperi navigatorem",
    copyLink: "Copia nexum",
    linkCopied: "Nexus copiatus!",
    waiting: "Expectans approbationem tuam…",
    expiresIn: "Expirat in {{minutes}} min",
    cancel: "Abroga",
    denied: "Introitus recusatus est. Si ipse id incepisti, iterum tempta.",
    expired: "Codex expiravit. Iterum incipe, quaeso.",
    failed: "Non potuit intrare. Inspice conexionem tuam et iterum tempta.",
    notRemembered:
      "Clavarium huius computatri non praesto est, ergo proximo tempore iterum intrare debebis.",
    safety: "Numquam divide codicem. Solum navigator tuus te intrare facit.",
  },
  server: {
    title: "Quis servitor?",
    lead: "Quivis servitorem Tokuly currere potest. Inscribe inscriptionem tui (exempli gratia tokuly.example).",
    label: "Inscriptio servitoris",
    submit: "Conecta ad hunc servitorem",
    checking: "Inspiciens servitorem…",
    change: "Muta servitorem",
    back: "Retro",
    invalid:
      "Hoc non videtur ut inscriptio. Inscribe id ut tokuly.example aut https://tokuly.example.",
    insecure: "Solum servitores https adhiberi possunt. Inspice an inscriptio incipiat cum https://.",
    unreachable:
      "Non potuit servitorem attingere. Inspice an inscriptio sit servitoris Tokuly et an online sis.",
    notTokuly: "Hoc non videtur esse servitor Tokuly. Inspice inscriptionem.",
    notKept: "Non potuit servitorem servare. Iterum incipe app et tempta.",
  },
  views: {
    label: "Visus",
  },
  overlays: {
    urlHidden: "(celatum — preme ostende ut videas)",
    previewLead:
      "Semel servatum, hoc widget exacte ut OBS ostendit. Admonitiones probationis hic quoque apparent.",
    previewElsewhere:
      "URL huius widget alio monstrat quam servitor quem elegisti, ergo hic non ostenditur.",
  },
  account: {
    signOut: "Exi",
    signedInAs: "Ingressus ut {{name}}",
  },
  streams: {
    title: "Fluxus",
    empty: "Nondum fluxus. Incipe unum cum “Crea fluxum”!",
    noChannelTitle: "Primum fac canalem!",
    noChannelBody: "Vivus is ex canali. Capit 30 secunda in web.",
    openWeb: "Fac unum in web",
    reload: "Iterum onera",
    pick: "Elige fluxum a sinistra",
    pickLead: "Clavis fluxus eius, colloquium et numeri vivi hic apparent.",
  },
  monitor: {
    title: "Quid spectatores accipiunt",
    lead: "Lusum ex servitore mediorum eo modo quo spectatores ludunt. Inspice an imago et sonus veniant, et quam longe post sint.",
    connecting: "Expectans imaginem…",
    transport: "Ludus",
    webrtc: "Mora parva (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Spectatores in mora parva spectant",
    viewersHls: "Spectatores per HLS spectant",
  },
  archive: {
    title: "Archivum",
    readyLead: "Specta id in web, cum colloquio repetito iuxta.",
    watch: "Specta archivum",
    none: 'Hic fluxus nullum archivum habet ("Serva archivum" off erat, aut nihil registratum est).',
  },
  create: {
    title: "Crea fluxum",
    titleLabel: "Titulus",
    schedule: "Programma pro postea",
    when: "Incipit ad",
    submit: "Crea fluxum",
    submitScheduled: "Programma fluxum",
  },
  edit: {
    audienceOnWeb: "Hic auditor (circulus, amici proximi) in web mutatur.",
  },
  publish: {
    methodLead: "I vivus recte ex hac app, aut utere OBS aut alio encoder.",
    app: "Ex hac app",
    denied: "Accessus ad cameram et microphonum off est. Inspice optiones secreti computatri tui",
    unsupported: "Hoc systema ex app emittere non potest. Utere OBS aut alio encoder",
    keepOpen:
      "Tene hanc fenestram apertam. Mutare ad alium fluxum aut claudere app missionem sistit.",
  },
  stream: {
    goLive: "In aere i",
    end: "Fini fluxum",
    endConfirm: "Finire fluxum? Spectatoribus dicitur, et resumi non potest.",
    cancel: "Abroga fluxum",
    cancelConfirm: "Abrogare hunc fluxum? Exit ex programmate.",
    openPage: "Aperi paginam spectandi in navigatore tuo",
  },
  stats: {
    label: "Nunc",
    viewers: "Spectant",
    peak: "Culmen",
    likes: "Placita",
    gifts: "Dona",
    giftCoins: "{{formatted}} nummi",
    uptime: "Tempus in aere",
  },
  chat: {
    slowMode: "Modus lentus",
    unpin: "Deaffige",
    unpinned: "Deaffixum",
  },
  confirm: {
    yes: "Ita",
    no: "Non nunc",
  },
} satisfies Strings<typeof ja>;