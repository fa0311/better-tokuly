import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Dêsktôpv laiv aļţrûl!",
    lead: "OBS ţâpţâ strîm aļţrûl ûn čât aļţâl. Aļţrûlţraţ Tokuly akâunt aļţrûl aţţalëiţ.",
    start: "Brâuzêr aļţrûl aţţalëiţ",
    starting: "Aļţrûlţra…",
    codeTitle: "Brâuzêrţâ kôd ţâi aprûvâl",
    codeLead:
      "Brâuzêr Tokuly aprûvâl pêj aļţâlţâl. Aļţřûl kôd aļţâlţâ ţâi “Aprûvâl” tap.",
    codeLabel: "Aţţâlţra kôd",
    openAgain: "Brâuzêr aļţrâ aļţâl",
    copyLink: "Aļţţâl kôpîa",
    linkCopied: "Aļţţâl kôpîaţţâl!",
    waiting: "Aprûvâl aļţâlţţâi…",
    expiresIn: "{{minutes}} mîn ţâkâl ţâlţâl",
    cancel: "Aļţkâlţra",
    denied: "Aţţalëiţ aļţkâlţţâl. Eţâl aļţrûlţâ ţâi, aļţrâ ţrûl.",
    expired: "Kôd ţâlţâl. Aļţrâ aļţrûl.",
    failed: "Aţţalëiţ ţâlţâç. Kônêkšôn aļţâl ûn aļţrâ ţrûl.",
    notRemembered:
      "Kômpjûtêr tļâi kîčein aļţâlţâç, aļţrâţ ţëmâ aļţrâ aţţalëiţ ţekšâl.",
    safety: "Kôd šëiţřaţ ţâç. Eţâl brâuzêr aļţâl aţţalëiţţâl.",
  },
  server: {
    title: "Ţâi sérvêr?",
    lead: "Aļţâl Tokuly sérvêr ţrûlţraţ. Eţâl sérvêr tļâi adrês ëţâl (ţ.p. tokuly.example).",
    label: "Sérvêr adrês",
    submit: "Sérvêr ţâiţâ aţţalëiţ",
    checking: "Sérvêr aļţkâlţra…",
    change: "Sérvêr ëţrûlţra",
    back: "Aļţrâl",
    invalid:
      "Adrês ţâi ţřâļţâç. tokuly.example ëiţřâi https://tokuly.example ţâi ëţâl.",
    insecure: "https sérvêrái aļţâl aļţrûlţraţ. Adrês https:// aļţrûl aļţrûlţâl aļţâl.",
    unreachable:
      "Sérvêr aţţalëiţţra ţâlţâç. Adrês Tokuly sérvêr ţâi ûn onlain ëţâl aļţâl.",
    notTokuly: "Ţâi Tokuly sérvêr ţâç ţâi aļţâlţâl. Adrês aļţâl.",
    notKept: "Sérvêr šëiţâl ţâlţâç. Ap aļţrâ aļţrûl ûn aļţrâ ţrûl.",
  },
  views: {
    label: "Aļţâlţrái",
  },
  overlays: {
    urlHidden: "(aļţţâlţâl — aļţâlţraţ aļţâl)",
    previewLead:
      "Šëiţâl ţrâiv, ţâi wijêt OBS ţâi aļţřûl aļţâlţâl. Têst alêrtái ţâi aļţâlţâl.",
    previewElsewhere:
      "Wijêt tļâi URL aļţrûlţâi sérvêrv ţâç, ţâi aļţâlţâç.",
  },
  account: {
    signOut: "Aļţrâl",
    signedInAs: "{{name}} ţâi aţţalëiţţâl",
  },
  streams: {
    title: "Strîmái",
    empty: "Strîmái ţâç ëţâç. “Strîm ţrûl” aļţrûl aļţrûl!",
    noChannelTitle: "Aļţţrâi kânâl ţrûl!",
    noChannelBody: "Kânâlv laiv aļţrûlţâl. Wêbţâ 30 sek.",
    openWeb: "Wêbţâ ţrûl",
    reload: "Aļţrâ aļţâl",
    pick: "Çêpţâ strîm aļţrûl",
    pickLead: "Strîm kî, čât ûn laiv nômbêrái ţâi aļţâlţâl.",
  },
  monitor: {
    title: "Aļţâlţâi ţâi aļţâlţâl",
    lead: "Mêdîa sérvêrv aļţâlţâi aļţřûl plêi. Pîktûr ûn sâund aļţâl, ûn ţë lâg aļţâl.",
    connecting: "Pîktûr aļţâlţţâi…",
    transport: "Plêibâk",
    webrtc: "Lô lâtnsî (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Aļţâlţâi lô lâtnsîţâ aļţâlţâl",
    viewersHls: "Aļţâlţâi HLSţâ aļţâlţâl",
  },
  archive: {
    title: "Aršîv",
    readyLead: "Wêbţâ aļţâl, čât rîplêi aļţár.",
    watch: "Aršîv aļţâl",
    none: 'Strîm ţâi aršîv ţâç ("Aršîv şëiţâl" aļţkâlţâl, ëiţřâi rêkôrd ţâç).',
  },
  create: {
    title: "Strîm ţrûl",
    titleLabel: "Tîtul",
    schedule: "Aļţrâţ ţâkâl aļţrûlţra",
    when: "Aļţrûlţâl",
    submit: "Strîm ţrûl",
    submitScheduled: "Strîm aļţrûlţra",
  },
  edit: {
    audienceOnWeb: "Aļţâlţâi (sërkêl, aļţţâl alţräiţ) wêbţâ ëţrûlţâl.",
  },
  publish: {
    methodLead: "Ap ţâiv laiv aļţrûl, ëiţřâi OBS/ênkôdêr aļţrûl.",
    app: "Ap ţâiv",
    denied: "Kâmêra ûn maik aļţâlţra aļţkâlţâl. Kômpjûtêr prîvâsî ëţalţrái aļţâl",
    unsupported: "Sîstêm ţâi apv brôdkâst aļţâlţâç. OBS ëiţřâi ênkôdêr aļţrûl",
    keepOpen:
      "Wîndô ţâi aļţâl ţâp. Ëlţâ strîmţâ aļţrûl ëiţřâi ap kţalëiţ ţâi ëţrâļţra ţâlţâl.",
  },
  stream: {
    goLive: "Laiv aļţrûl",
    end: "Strîm ţâlţra",
    endConfirm: "Strîm ţâlţraţţâ? Aļţâlţâiţâ ëţrâļţâl, aļţrâ aļţrûlţraţ ţâç.",
    cancel: "Strîm aļţkâlţra",
    cancelConfirm: "Strîm aļţkâlţraţţâ? Šêdûlv aļţrâlţâl.",
    openPage: "Brâuzêrţâ wôč pêj aļţâl",
  },
  stats: {
    label: "Ţrâ",
    viewers: "Aļţâlţraţ",
    peak: "Pîk",
    likes: "Aļţâlţrái",
    gifts: "Gîftái",
    giftCoins: "{{formatted}} kôinái",
    uptime: "Aptaim",
  },
  chat: {
    slowMode: "Slô môd",
    unpin: "Pin kţalëiţ",
    unpinned: "Pin kţalëiţţâl",
  },
  confirm: {
    yes: "Jâ",
    no: "Ţrâ ţâç",
  },
} satisfies Strings<typeof ja>;