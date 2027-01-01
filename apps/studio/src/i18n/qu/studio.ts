import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Qam escritorioykimanta kawsalla apachiy!",
    lead: "OBS wan paqta apachiy, rimayta qawaykuspa. Tokuly kuwintaykiwan yaykuy qallariskaykipaq.",
    start: "Navegadorwan yaykuy",
    starting: "Wakichichkan…",
    codeTitle: "Kay kodigota navegadorpi chiqapchay",
    codeLead:
      "Navegadorqa Tokuly chiqapchay p'anqanta kichan. Kaylla kodigo rikurqa, “Chiqapchay” ñit'iy.",
    codeLabel: "Chiqapchay kodigo",
    openAgain: "Navegadorta huktawan kichay",
    copyLink: "T'inqita kopiyay",
    linkCopied: "T'inqi kopiyasqa!",
    waiting: "Chiqapchayta suyachkan…",
    expiresIn: "{{minutes}} min qhipaman tukunqa",
    cancel: "Sayachiy",
    denied: "Yaykuyqa mana chaskisqa. Qam kikin qallarirqanki chay, huktawan kallpachay.",
    expired: "Kodigoqa tukusqa. Huktawan qallariy.",
    failed: "Yaykuyta atirqanchu. Tinkiyta qawaykuspa huktawan kallpachay.",
    notRemembered:
      "Kay computadorapa llawi waqaychana mana kanchu, qhipaman yaykuspa huktawan yaykuyta atinki.",
    safety: "Kodigota mana pipamanpas qillqay. Qampa navegadorllayki yaykuchiyta atin.",
  },
  server: {
    title: "Mayqin servidorman?",
    lead: "Pipas Tokuly servidorta churayta atin. Qam llamk'achisqayki servidorda qayayta qillqay (hina: tokuly.example).",
    label: "Servidorpa qayaynin",
    submit: "Kay servidorman tinkiy",
    checking: "Servidorta qawaychkan…",
    change: "Servidorta tikray",
    back: "Kutiy",
    invalid:
      "Kayqa qayay hina mana kanchu. tokuly.example utaq https://tokuly.example hina qillqay.",
    insecure: "https servidorkunallapi tinkiyta atin. Qayayqa https://-wan qallarin kasqanta qawaykuy.",
    unreachable:
      "Servidorman mana tinkirqanchu. Qayayqa Tokuly servidorpa kasqanta hinaspa internetpi kasqaykita qawaykuy.",
    notTokuly: "Kayqa Tokuly servidor hina mana kanchu. Qayayta qawaykuy.",
    notKept: "Servidorta waqaychayta atirqanchu. Aplikacionta musuqmanta qallarichiy hinaspa huktawan kallpachay.",
  },
  views: {
    label: "Rikuykuna",
  },
  overlays: {
    urlHidden: "(pakanasqa — rikuchiy ñit'inaykipaq rikunki)",
    previewLead:
      "Waqaychay kuptin, widgetqa OBS-pi rikunqan hina kaypi rikukunqa. Prueba willachiykunaqa kaypipas rikukun.",
    previewElsewhere:
      "Kay widgetpa URL-nin akllasqayki servidormanta huk mayman qawakun, chayrayku kaypi mana rikukun.",
  },
  account: {
    signOut: "Kuwintamanta lluqsiy",
    signedInAs: "{{name}} kuwintawan yaykusqa",
  },
  streams: {
    title: "Apachiykuna",
    empty: "Manaraq apachiykuna kanchu. “Apachiyta kamay”wan qallariy!",
    noChannelTitle: "Qallarispalla sinrikuta kamay!",
    noChannelBody: "Kawsallaqa sinrikumanta apachin. Webpi 30 segundollapi kamayta atin.",
    openWeb: "Webpi kamay",
    reload: "Huktawan apay",
    pick: "Llawiqpi kaq apachiyta akllay",
    pickLead: "Paypa apachiy llawin, rimaynin, kawsalla yupaykuna kaypi rikukun.",
  },
  monitor: {
    title: "Qhawaykuqkuna chaskisqan",
    lead: "Media servidormanta qhawaykuqkuna hina pukllachisqa. Rikch'ay uyariy chayananta, hayk'atam qhipa kasqanta qawaykuy.",
    connecting: "Rikch'ayta suyachkan…",
    transport: "Pukllachiy",
    webrtc: "Pisi qhipa (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Qhawaykuqkunaqa pisi qhipawan qhawanku",
    viewersHls: "Qhawaykuqkunaqa HLSwan qhawanku",
  },
  archive: {
    title: "Arkiwu",
    readyLead: "Webpi qhaway, rimayta paqta huktawan pukllachispa.",
    watch: "Arkiwuta qhaway",
    none: 'Kay apachiyupa arkiwu mana kanchu ("Arkiwuta waqaychay" mana chaskisqa karqan, utaq manam imapas qillqasqa karqanchu).',
  },
  create: {
    title: "Apachiyta kamay",
    titleLabel: "Suti",
    schedule: "Pacha qatiqchisqa",
    when: "Qallariy pacha",
    submit: "Apachiyta kamay",
    submitScheduled: "Apachiyta pacha qatiqchisqa",
  },
  edit: {
    audienceOnWeb: "Kay qhawaykuqkunaqa (huñu, ancha amigokuna) Webpi tikrakun.",
  },
  publish: {
    methodLead: "Kay aplikacionmanta chiqap kawsalla apachiy, utaq OBS utaq huk kodigoyuqwan.",
    app: "Kay aplikacionmanta",
    denied: "Cámara hinaspa micrófono mana chaskisqa. Computadoraykipa pakay wakichiykunata qawaykuy",
    unsupported: "Kay sistemapiqa aplikacionmanta mana apachiyta atinchu. OBS utaq huk kodigoyuqwan apachiy",
    keepOpen:
      "Kay ventana kichasqa saqiy. Huk apachiyta tikraspa utaq aplikacionta wichq'aspa apachiyqa sayakunqa.",
  },
  stream: {
    goLive: "Kawsalla apachiy",
    end: "Apachiyta tukuchiy",
    endConfirm: "Apachiyta tukuchisunchu? Qhawaykuqkunaman willachiy qachunqa, mana huktawan qallarichiyta atinchu.",
    cancel: "Apachiyta sayachiy",
    cancelConfirm: "Kay apachiyta sayachisunchu? Pacha qatiqchisqamanta hurqakunqa.",
    openPage: "Qhaway p'anqata navegadorpi kichay",
  },
  stats: {
    label: "Kunanlla",
    viewers: "Qhawaykachkan",
    peak: "Aswan yalliq",
    likes: "Munasqakuna",
    gifts: "Qurikuna",
    giftCoins: "{{formatted}} monedakuna",
    uptime: "Kawsalla pacha",
  },
  chat: {
    slowMode: "Pisi utqay",
    unpin: "Taqyachisqa hurquy",
    unpinned: "Taqyachisqa hurqusqa",
  },
  confirm: {
    yes: "Arí",
    no: "Kunan mana",
  },
} satisfies Strings<typeof ja>;
