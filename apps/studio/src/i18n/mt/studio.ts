import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Mur live mid-desktop tiegħek!",
    lead: "Mexxi l-istream tiegħek ħdejn OBS u żomm għajnejk fuq iċ-chat. Idħol bil-kont tiegħek ta' Tokuly biex tibda.",
    start: "Idħol bil-browser tiegħek",
    starting: "Qed nippreparaw…",
    codeTitle: "Approva dan il-kodiċi fil-browser tiegħek",
    codeLead:
      "Il-browser tiegħek jiftaħ il-paġna tal-approvazzjoni ta' Tokuly. Jekk juri l-istess kodiċi, agħfas “Approva”.",
    codeLabel: "Kodiċi ta' konferma",
    openAgain: "Erġa' iftaħ il-browser",
    copyLink: "Ikkopja l-link",
    linkCopied: "Il-link ġiet ikkupjata!",
    waiting: "Qed nistennew l-approvazzjoni tiegħek…",
    expiresIn: "Jiskadi fi {{minutes}} min",
    cancel: "Ikkanċella",
    denied: "Id-dħul ġie miċħud. Jekk bdejtu int stess, erġa' pprova.",
    expired: "Il-kodiċi skada. Jekk jogħġbok ibda mill-ġdid.",
    failed: "Ma stajtx nidħol. Iċċekkja l-konnessjoni tiegħek u erġa' pprova.",
    notRemembered:
      "Iċ-ċavetta tal-kompjuter tiegħek mhix disponibbli, għalhekk ikollok terġa' tidħol id-darba li jmiss.",
    safety: "Qatt taqsam il-kodiċi. Il-browser tiegħek biss idaħħlek.",
  },
  server: {
    title: "Liema server?",
    lead: "Kulħadd jista' jmexxi server ta' Tokuly. Daħħal l-indirizz ta' tiegħek (pereżempju tokuly.example).",
    label: "Indirizz tas-server",
    submit: "Qabbad ma' dan is-server",
    checking: "Qed niċċekkjaw is-server…",
    change: "Ibdel is-server",
    back: "Lura",
    invalid:
      "Dak ma jidhirx bħal indirizz. Daħħlu bħal tokuly.example jew https://tokuly.example.",
    insecure: "Biss servers https jistgħu jintużaw. Iċċekkja li l-indirizz jibda b'https://.",
    unreachable:
      "Ma stajtx nilħaq is-server. Iċċekkja li l-indirizz huwa ta' server ta' Tokuly u li inti online.",
    notTokuly: "Dan ma jidhirx li huwa server ta' Tokuly. Iċċekkja l-indirizz.",
    notKept: "Ma stajtx nissejvja s-server. Erġa' ixgħel l-app u erġa' pprova.",
  },
  views: {
    label: "Veduti",
  },
  overlays: {
    urlHidden: "(moħbi — agħfas uri biex tarah)",
    previewLead:
      "Ladarba ssejvjat, dan juri l-widget eżatt kif se jurih OBS. L-allerti tat-test jidhru hawn ukoll.",
    previewElsewhere:
      "L-URL ta' dan il-widget jipponta x'imkien ieħor barra s-server li għażilt, għalhekk ma jintweriex hawn.",
  },
  account: {
    signOut: "Oħroġ",
    signedInAs: "Dħalt bħala {{name}}",
  },
  streams: {
    title: "Streams",
    empty: "Għad m'hemmx streams. Ibda wieħed b'“Oħloq stream”!",
    noChannelTitle: "Agħmel kanal l-ewwel!",
    noChannelBody: "Tmur live minn kanal. Jieħu 30 sekonda fuq il-web.",
    openWeb: "Agħmel wieħed fuq il-web",
    reload: "Erġa' tella'",
    pick: "Agħżel stream fuq ix-xellug",
    pickLead: "Iċ-ċavetta tal-istream, iċ-chat u n-numri live tiegħu jidhru hawn.",
  },
  monitor: {
    title: "Dak li jaraw it-telespettaturi",
    lead: "Jindaqq mis-server tal-midja bħalma jdoqquh it-telespettaturi. Iċċekkja li l-istampa u l-ħoss jaslu, u kemm huma lura.",
    connecting: "Qed nistennew l-istampa…",
    transport: "Daqq",
    webrtc: "Latenza baxxa (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "It-telespettaturi jaraw b'latenza baxxa",
    viewersHls: "It-telespettaturi jaraw permezz ta' HLS",
  },
  archive: {
    title: "Arkivju",
    readyLead: "Araha fuq il-web, biċ-chat jerġa' jindaqq ħdejha.",
    watch: "Ara l-arkivju",
    none: 'Dan l-istream m\'għandux arkivju ("Żomm arkivju" kien mitfi, jew ma ġie rreġistrat xejn).',
  },
  create: {
    title: "Oħloq stream",
    titleLabel: "Titlu",
    schedule: "Skeda għal aktar tard",
    when: "Jibda fi",
    submit: "Oħloq stream",
    submitScheduled: "Skeda l-istream",
  },
  edit: {
    audienceOnWeb: "Dan l-udjenza (lista, ħbieb mill-qrib) jinbidel fuq il-web.",
  },
  publish: {
    methodLead: "Mur live dirett minn din l-app, jew uża OBS jew encoder ieħor.",
    app: "Minn din l-app",
    denied: "L-aċċess għall-kamera u l-mikrofonu huwa mitfi. Iċċekkja s-settings tal-privatezza tal-kompjuter tiegħek",
    unsupported: "Din is-sistema ma tistax tixxandar mill-app. Uża OBS jew encoder ieħor",
    keepOpen:
      "Żomm din it-tieqa miftuħa. Li taqleb għal stream ieħor jew tagħlaq l-app twaqqaf l-ibgħat.",
  },
  stream: {
    goLive: "Mur live",
    end: "Temm l-istream",
    endConfirm: "Ttemm l-istream? It-telespettaturi jingħadulhom, u ma jistax jerġa' jibda.",
    cancel: "Ikkanċella l-istream",
    cancelConfirm: "Tikkkanċella dan l-istream? Jitlaq mill-iskeda.",
    openPage: "Iftaħ il-paġna tat-taraġ fil-browser tiegħek",
  },
  stats: {
    label: "Bħalissa",
    viewers: "Qed jaraw",
    peak: "Quċċata",
    likes: "Likes",
    gifts: "Rigali",
    giftCoins: "{{formatted}} muniti",
    uptime: "Ħin mixgħul",
  },
  chat: {
    slowMode: "Modalità bil-mod",
    unpin: "Neħħi t-twaħħil",
    unpinned: "It-twaħħil tneħħa",
  },
  confirm: {
    yes: "Iva",
    no: "Mhux issa",
  },
} satisfies Strings<typeof ja>;