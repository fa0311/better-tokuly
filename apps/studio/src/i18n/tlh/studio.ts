import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "De'wI'lIjvo' yIchu'!",
    lead: "OBS ret chulIj yISeH 'ej jaw yIbej. taghmeH Tokuly taHlIj yI'el.",
    start: "De'wI'lIj lo'meH yI'el",
    starting: "SuHtaH…",
    codeTitle: "De'wI'lIjDaq ngoqvam yIchaw'",
    codeLead:
      "De'wI'lIj Tokuly chaw' nav poSmoH. ngoq rap 'aghchugh, \"yIchaw'\" yI'uy.",
    codeLabel: "'ol ngoq",
    openAgain: "De'wI' yIpoSmoHqa'",
    copyLink: "Hev yIlao'",
    linkCopied: "Hev laolu'!",
    waiting: "chawlIj loStaH…",
    expiresIn: "{{minutes}} tupDaq pItlh",
    cancel: "yIqIl",
    denied: "'el Qo'lu'. SoH taghchugh, yInIDqa'.",
    expired: "ngoq poH tlhu'. yItaghqa'.",
    failed: "'ellaHbe'. rar yI'ol 'ej yInIDqa'.",
    notRemembered:
      "De'wI'vam ngaQ pol tu'be'lu', vaj pItlh bI'elqa'nIS.",
    safety: "ngoq yI'aghQo'. De'wI'lIj neH Du'elmoH.",
  },
  server: {
    title: "turwI' nuq?",
    lead: "Hoch Tokuly turwI' SeHlaH. lIjlIj Daq yIghItlh (ghu: tokuly.example).",
    label: "turwI' Daq",
    submit: "turwI'vam yIrar",
    checking: "turwI' 'oltaH…",
    change: "turwI' yIchoH",
    back: "chegh",
    invalid:
      "Daq rurbe'. tokuly.example pagh https://tokuly.example rur yIghItlh.",
    insecure: "https turwI' neH lo'laH. Daq https:// tagh 'e' yI'ol.",
    unreachable:
      "turwI' SIchlaHbe'. Daq Tokuly turwI' 'oH 'e' 'ej bIrar 'e' yI'ol.",
    notTokuly: "Tokuly turwI' rurbe'law'. Daq yI'ol.",
    notKept: "turwI' toDlaHbe'. jan yItaghqa' 'ej yInIDqa'.",
  },
  views: {
    label: "HaSta",
  },
  overlays: {
    urlHidden: "(So'lu' — leghmeH yI'agh yI'uy)",
    previewLead:
      "toDlu'DI', OBS leghbogh rur janvam naDev 'agh. nID QIn naDev je 'agh.",
    previewElsewhere:
      "janvam URL DawIvpu'bogh turwI'vo' pIm, vaj naDev 'aghbe'lu'.",
  },
  account: {
    signOut: "yImej",
    signedInAs: "{{name}} rur 'ellu'",
  },
  streams: {
    title: "chu'mey",
    empty: "chu' pagh. \"chu' yIchenmoH\" lo'meH yItagh!",
    noChannelTitle: "wa'DIch Se' yIchenmoH!",
    noChannelBody: "Se'vo' bIchu'. De'wI'Daq 30 lup.",
    openWeb: "De'wI'Daq yIchenmoH",
    reload: "yIlI'qa'",
    pick: "poSvo' chu' yIwIv",
    pickLead: "chu' ngaQ, jaw, yIn mI' naDev 'agh.",
  },
  monitor: {
    title: "bejwI' leghbogh",
    lead: "bejwI' chu'bogh rur De'wI' turwI'vo' chu'lu'. mIllogh wab paw 'e' 'ej 'ar QIt yI'ol.",
    connecting: "mIllogh loStaH…",
    transport: "chu'",
    webrtc: "QIt mach (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "bejwI' QIt mach lo'",
    viewersHls: "bejwI' HLS lo'",
  },
  archive: {
    title: "pol",
    readyLead: "De'wI'Daq yIbej, jaw cha'qa' tlhej.",
    watch: "pol yIbej",
    none: 'chuvam pol ghajbe\' ("pol yIpol" Qotlhlu\', pagh jonbe\'lu\').',
  },
  create: {
    title: "chu' yIchenmoH",
    titleLabel: "pab",
    schedule: "pItlh nabmeH",
    when: "tagh",
    submit: "chu' yIchenmoH",
    submitScheduled: "chu' yInab",
  },
  edit: {
    audienceOnWeb: "bejwIvam (ghomHom, jup chuS) De'wI'Daq choHlu'.",
  },
  publish: {
    methodLead: "janvamvo' DaH yIchu', pagh OBS latlh jan yIlo'.",
    app: "janvamvo'",
    denied: "mIllogh qonwI' wab QupwI' je Qotlhlu'. De'wI'lIj pegh SeHlaw yI'ol",
    unsupported: "patvam janvamvo' chu'laHbe'. OBS latlh jan yIlo'",
    keepOpen:
      "Qorwaghvam yIpoSmoHtaH. chu' latlh DawIvchugh pagh jan DaSoQmoHchugh ngeH mev.",
  },
  stream: {
    goLive: "yIchu'",
    end: "chu' yImev",
    endConfirm: "chu' Damev'a'? bejwI'vaD jatlhlu', 'ej taHqa'laHbe'.",
    cancel: "chu' yIqIl",
    cancelConfirm: "chuvam DaqIl'a'? nabvo' mej.",
    openPage: "De'wI'lIjDaq bej nav yIpoSmoH",
  },
  stats: {
    label: "DaH",
    viewers: "bejtaH",
    peak: "nIv",
    likes: "parHa'",
    gifts: "nobmey",
    giftCoins: "{{formatted}} DeQ Huch",
    uptime: "chu' poH",
  },
  chat: {
    slowMode: "QIt Segh",
    unpin: "yIveQHa'",
    unpinned: "veQHa'lu'",
  },
  confirm: {
    yes: "HIja'",
    no: "DaH Qo'",
  },
} satisfies Strings<typeof ja>;
