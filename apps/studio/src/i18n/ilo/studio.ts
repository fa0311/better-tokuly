import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Ag-live manipud iti desktopmo!",
    lead: "Patarayem ti streammo a kakuyog ti OBS ket bantayan ti chat. Ag-sign in iti Tokuly accountmo tapno mangrugi.",
    start: "Ag-sign in babaen iti browser mo",
    starting: "Aghanda…",
    codeTitle: "Aprobaran daytoy a kodigo iti browser mo",
    codeLead:
      "Lukatan ti browser mo ti panid ti panag-aprobar ti Tokuly. No ipakitana ti isu a kodigo, pinduton ti “Aprobaran”.",
    codeLabel: "Kodigo ti pannakakumpirma",
    openAgain: "Lukatan manen ti browser",
    copyLink: "Kopiaen ti link",
    linkCopied: "Nakopia ti link!",
    waiting: "Agur-uray iti panag-aprobar mo…",
    expiresIn: "Maexpire iti {{minutes}} a min",
    cancel: "Kanselaren",
    denied: "Saan a na-aprobar ti panag-sign in. No ikaw mismo ti nangrugi, padasen manen.",
    expired: "Naexpire ti kodigo. Padasen manen.",
    failed: "Saan a nakapag-sign in. Kitaen ti koneksion mo ket padasen manen.",
    notRemembered:
      "Saan a magun-od ti keychain daytoy a computer, isu a masapulmo a ag-sign in manen iti sumaruno.",
    safety: "Dimo ibingay ti kodigo. Ti bukodmo laeng a browser ti mang-sign in kenka.",
  },
  server: {
    title: "Ania a server?",
    lead: "Siasinoman ti mabalin a mangpataray iti server ti Tokuly. Ikabil ti adres ti server mo (kas halimbawa tokuly.example).",
    label: "Adres ti server",
    submit: "Kumonekta iti daytoy a server",
    checking: "Agkita iti server…",
    change: "Baliwan ti server",
    back: "Agsubli",
    invalid:
      "Dayta ket saan a kasla adres. Ikabil iti kas tokuly.example wenno https://tokuly.example.",
    insecure: "Dagiti https a server laeng ti mabalin. Kitaen ti adres ket mangrugi iti https://.",
    unreachable:
      "Saan a naabot ti server. Kitaen no adres ti maysa a server ti Tokuly ket online ka.",
    notTokuly: "Daytoy ket saan a kasla server ti Tokuly. Kitaen ti adres.",
    notKept: "Saan a naidulin ti server. I-restart ti app ket padasen manen.",
  },
  views: {
    label: "Dagiti panangkita",
  },
  overlays: {
    urlHidden: "(naitago — pinduton ti ipakita tapno makita)",
    previewLead:
      "No naidulin, ipakitana daytoy ti widget a kas eksakto a lumto iti OBS. Lumto ditoy pay dagiti test a alerto.",
    previewElsewhere:
      "Ti URL daytoy a widget ket mangiturong iti sabali a lugar a saan ti pinili mo a server, isu a saan a maipakita ditoy.",
  },
  account: {
    signOut: "Ag-sign out",
    signedInAs: "Naka-sign in a kas ni {{name}}",
  },
  streams: {
    title: "Dagiti stream",
    empty: "Awan pay ti stream. Rugin ti maysa babaen iti “Mangaramid iti stream”!",
    noChannelTitle: "Mangaramid iti channel umuna!",
    noChannelBody: "Ag-live ka manipud iti channel. 30 a segundo laeng iti web.",
    openWeb: "Mangaramid iti maysa iti web",
    reload: "Ikarga manen",
    pick: "Pumili ti stream iti kanigid",
    pickLead: "Ditoy lumto ti stream key na, ti chat ken dagiti bilang ti live.",
  },
  monitor: {
    title: "Ania ti maawat dagiti agbuybuya",
    lead: "Iputar daytoy manipud iti media server a kas panagputar dagiti agbuybuya. Kitaen no dumating ti ladawan ken ti tunog, ken no INTO a kalayo ti dagsaanda.",
    connecting: "Agur-uray iti ladawan…",
    transport: "Panagputar",
    webrtc: "Bassit a latency (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Dagiti agbuybuya ket mannood iti bassit a latency",
    viewersHls: "Dagiti agbuybuya ket mannood babaen iti HLS",
  },
  archive: {
    title: "Arkibo",
    readyLead: "Nooden iti web, addaan iti panag-uulit ti chat iti abayna.",
    watch: "Nooden ti arkibo",
    none: 'Daytoy a stream ket awan ti arkibona ("Itago ti arkibo" ket naka-off, wenno awan ti nairekord).',
  },
  create: {
    title: "Mangaramid iti stream",
    titleLabel: "Titulo",
    schedule: "Itakda para iti masakbay",
    when: "Mangrugi iti",
    submit: "Mangaramid iti stream",
    submitScheduled: "Itakda ti stream",
  },
  edit: {
    audienceOnWeb: "Dagiti makakita (sirkulo, kangrunaan a gagayyem) ket mabalbaliwan iti web.",
  },
  publish: {
    methodLead: "Ag-live dagus manipud iti daytoy a app, wenno usaren ti OBS wenno sabali nga encoder.",
    app: "Manipud iti daytoy a app",
    denied: "Naka-off ti panagusar ti camera ken microphone. Kitaen dagiti setting ti privacy ti computer mo",
    unsupported: "Saan a mabalin a magbroadcast daytoy a sistema manipud iti app. Usaren ti OBS wenno sabali nga encoder",
    keepOpen:
      "Ipasong ti daytoy a window a lukat. Ti panaglipat iti sabali a stream wenno panagserra iti app ket ipasardengna ti panagipadala.",
  },
  stream: {
    goLive: "Ag-live",
    end: "Ipasardeng ti stream",
    endConfirm: "Ipasardeng ti stream? Maipakaammo dagiti agbuybuya, ket saan a mabalin a ituloy manen.",
    cancel: "Kanselaren ti stream",
    cancelConfirm: "Kanselaren daytoy a stream? Mawawala iti iskedyul.",
    openPage: "Lukatan ti panid ti panagnood iti browser mo",
  },
  stats: {
    label: "Iti agdama",
    viewers: "Agbuybuya",
    peak: "Kangatuan",
    likes: "Dagiti gusto",
    gifts: "Dagiti regalo",
    giftCoins: "{{formatted}} a coins",
    uptime: "Oras ti panagtaray",
  },
  chat: {
    slowMode: "Nabayag a mode",
    unpin: "I-unpin",
    unpinned: "Na-unpin",
  },
  confirm: {
    yes: "Wen",
    no: "Saan pay ita",
  },
} satisfies Strings<typeof ja>;
