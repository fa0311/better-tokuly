import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Fado miresol do resolmi fado!",
    lead: "Fado miresolfa dofa OBS fado remi miredo do solmifa. Sollado do midore Tokuly fado fado fado.",
    start: "Sollado do miredo fado",
    starting: "Remifa…",
    codeTitle: "Remi midofa doremi do miredo fado",
    codeLead:
      "Miredo fado solfado famire remi Tokuly. Dofa doremi miredo midofa sola, fami “Remi”.",
    codeLabel: "Midofa remi",
    openAgain: "Solfado miredo lasi",
    copyLink: "Midosol famire",
    linkCopied: "Famire midosoldo!",
    waiting: "Remifa fado remi fado…",
    expiresIn: "Solfa do {{minutes}} min",
    cancel: "Dosol",
    denied: "Sollado lasi remido. Dofa dore fado doremi, solmi lasi.",
    expired: "Midofa solfa. Fado lasi.",
    failed: "Lasi fami sollado. Mire midosol fado fami lasi.",
    notRemembered:
      "Midofa resolmi do midorefa doremi lasi remifa, fasi dore remi sollado lasi fasi fasi.",
    safety: "Lasi famire midofa. Sola miredo fado sollado dore.",
  },
  server: {
    title: "Resolmi fado?",
    lead: "Doremi fami fado resolmi Tokuly. Mire resolmi do fado (fasi tokuly.example).",
    label: "Resolmi resolmi",
    submit: "Midosol do resolmi doremi",
    checking: "Miredo resolmi…",
    change: "Fasolre resolmi",
    back: "Solre",
    invalid:
      "Doremi lasi miredo fasi resolmi. Mire fasi tokuly.example lasi https://tokuly.example.",
    insecure: "Sola resolmi https fami remi. Miredo resolmi fado do https://.",
    unreachable:
      "Lasi fami midosol do resolmi. Miredo resolmi fado resolmi Tokuly fado dore midosol.",
    notTokuly: "Doremi lasi miredo fasi resolmi Tokuly. Mire resolmi.",
    notKept: "Lasi fami resoldo resolmi. Fasolre app fado fami lasi.",
  },
  views: {
    label: "Miredo",
  },
  overlays: {
    urlHidden: "(mifado — fami mire fado miredo)",
    previewLead:
      "Dofa resoldo, doremi miredo miresoldo fasi fasi OBS miredo. Soldo solmi miredo dofa lasi.",
    previewElsewhere:
      "URL miresoldo doremi fado dofa lasi do resolmi dore remi, fasi lasi miredo dofa.",
  },
  account: {
    signOut: "Solla sollado",
    signedInAs: "Sollado fasi {{name}}",
  },
  streams: {
    title: "Miresolfa",
    empty: "Lasi miresolfa doremi. Fado fasi do “Fado miresolfa”!",
    noChannelTitle: "Fado miresolfa fasi!",
    noChannelBody: "Dore fado miresol do miresolfa. Remi 30 s do web.",
    openWeb: "Fado fasi do web",
    reload: "Remi lasi",
    pick: "Remi miresolfa do solre",
    pickLead: "Midofa miresolfa, solmifa fado midorefa miresol miredo dofa.",
  },
  monitor: {
    title: "Doremi miredo remi",
    lead: "Fado do resolmi miresolfa fasi miredo miredo. Miredo doremi mirefa fado solfa midosol, fado dofa remifa doremi.",
    connecting: "Remifa fado mirefa…",
    transport: "Miredo",
    webrtc: "Remifa fasi (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Miredo miredo do remifa fasi",
    viewersHls: "Miredo miredo do HLS",
  },
  archive: {
    title: "Resoldo",
    readyLead: "Mire do web, do solmifa miredo dofa.",
    watch: "Mire resoldo",
    none: 'Miresolfa doremi lasi remi resoldo ("Remi resoldo" dosolla, lasi lasi resoldo).',
  },
  create: {
    title: "Fado miresolfa",
    titleLabel: "Misol",
    schedule: "Resolfa fado lasi",
    when: "Fado do",
    submit: "Fado miresolfa",
    submitScheduled: "Resolfa miresolfa",
  },
  edit: {
    audienceOnWeb: "Miredo doremi (remifa, famisol mifa) fasolredo do web.",
  },
  publish: {
    methodLead: "Fado miresol dofa do app doremi, lasi remi OBS lasi dorefa lasi.",
    app: "Do app doremi",
    denied: "Midosol do mirefa fado solfa dosolla. Mire resolfa mifasol do resolmi fado",
    unsupported: "Resolmi doremi lasi fami miresolfa do app. Remi OBS lasi dorefa lasi",
    keepOpen:
      "Remi midorefa doremi solfado. Fasolre do miresolfa lasi lasi dosolla app solla fami.",
  },
  stream: {
    goLive: "Fado miresol",
    end: "Solla miresolfa",
    endConfirm: "Solla miresolfa? Miredo soldo, fado lasi fami fasolre lasi.",
    cancel: "Dosol miresolfa",
    cancelConfirm: "Dosol miresolfa doremi? Solla do resolfa.",
    openPage: "Solfado famire miredo do miredo fado",
  },
  stats: {
    label: "Doremi",
    viewers: "Miredo",
    peak: "Solfa",
    likes: "Solfami",
    gifts: "Soldo",
    giftCoins: "{{formatted}} midorefa",
    uptime: "Doremi miresol",
  },
  chat: {
    slowMode: "Solfa lasi",
    unpin: "Solla famisoldo",
    unpinned: "Solla famisoldo",
  },
  confirm: {
    yes: "Solfa",
    no: "Lasi doremi",
  },
} satisfies Strings<typeof ja>;
