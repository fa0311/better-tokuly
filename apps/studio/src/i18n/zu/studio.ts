import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Sakaza bukhoma usuka kudeskithophu yakho!",
    lead: "Qhubekisa ukusakaza kwakho eceleni kwe-OBS futhi ubuke ingxoxo. Ngena nge-akhawunti yakho ye-Tokuly ukuze uqale.",
    start: "Ngena ngesiphequluli sakho",
    starting: "Kuyalungiselela…",
    codeTitle: "Gunyaza le khodi kusiphequluli sakho",
    codeLead:
      "Isiphequluli sakho sivula ikhasi lokugunyaza le-Tokuly. Uma libonisa ikhodi efanayo, cindezela “Gunyaza”.",
    codeLabel: "Ikhodi yokuqinisekisa",
    openAgain: "Vula isiphequluli futhi",
    copyLink: "Kopisha isixhumanisi",
    linkCopied: "Isixhumanisi sikopishiwe!",
    waiting: "Kulindele ukugunyazwa kwakho…",
    expiresIn: "Izophela emaminithini angu-{{minutes}}",
    cancel: "Khansela",
    denied: "Ukungena kunqatshiwe. Uma ukuqale wena, zama futhi.",
    expired: "Ikhodi iphelelwe yisikhathi. Sicela uqale futhi.",
    failed: "Akukwazekanga ukungena. Hlola uxhumo lwakho bese uzama futhi.",
    notRemembered:
      "Ikhiyachini yaleli khompyutha ayitholakali, ngakho uzodinga ukungena futhi ngokuzayo.",
    safety: "Ungalokothi wabelane ngekhodi. Isiphequluli sakho kuphela esikungenisayo.",
  },
  server: {
    title: "Iyiphi iseva?",
    lead: "Noma ubani angasebenzisa iseva ye-Tokuly. Faka ikheli leseva yakho (isibonelo tokuly.example).",
    label: "Ikheli leseva",
    submit: "Xhuma kule seva",
    checking: "Kuhlolwa iseva…",
    change: "Shintsha iseva",
    back: "Emuva",
    invalid:
      "Lokho akubonakali kuyikheli. Lifake kanje: tokuly.example noma https://tokuly.example.",
    insecure: "Kungasebenza kuphela amaseva e-https. Hlola ukuthi ikheli liqala ngo-https://.",
    unreachable:
      "Akukwazekanga ukufinyelela iseva. Hlola ukuthi ikheli elo leseva ye-Tokuly nokuthi uxhunyiwe.",
    notTokuly: "Lokhu akubonakali kuyiseva ye-Tokuly. Hlola ikheli.",
    notKept: "Akukwazekanga ukulondoloza iseva. Qala kabusha uhlelo bese uzama futhi.",
  },
  views: {
    label: "Ukubuka",
  },
  overlays: {
    urlHidden: "(kufihliwe — cindezela okuthi bonisa ukuze ukubone)",
    previewLead:
      "Uma isilondoloziwe, lokhu kubonisa iwijethi njengoba i-OBS izoyibonisa. Izaziso zokuhlola nazo zivela lapha.",
    previewElsewhere:
      "I-URL yale wijethi ikhomba kwenye indawo ngaphandle kweseva oyikhethile, ngakho ayiboniswa lapha.",
  },
  account: {
    signOut: "Phuma",
    signedInAs: "Ungenile njengo-{{name}}",
  },
  streams: {
    title: "Ukusakaza",
    empty: "Akukho kusakaza okwamanje. Qala ngokuthi “Dala ukusakaza”!",
    noChannelTitle: "Dala isiteshi kuqala!",
    noChannelBody: "Usakaza bukhoma usuka esiteshini. Kuthatha imizuzwana engu-30 kuwebhu.",
    openWeb: "Dala esinye kuwebhu",
    reload: "Layisha futhi",
    pick: "Khetha ukusakaza ngakwesobunxele",
    pickLead: "Ukhiye wokusakaza, ingxoxo nezinombolo zababukeli ababukhoma zivela lapha.",
  },
  monitor: {
    title: "Lokho ababukeli abakutholayo",
    lead: "Kudlalwa kusuka kuseva yemidiya njengoba ababukeli bekudlala. Hlola ukuthi isithombe nomsindo kuyafika, nokuthi kushiywe ngemuva kangakanani.",
    connecting: "Kulindelwe isithombe…",
    transport: "Ukudlalwa",
    webrtc: "Ukubambezeleka okuphansi (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Ababukeli babuka ngokubambezeleka okuphansi",
    viewersHls: "Ababukeli babuka nge-HLS",
  },
  archive: {
    title: "Ingobo",
    readyLead: "Bukela kuwebhu, nengxoxo iphindwa eceleni kwayo.",
    watch: "Bukela ingobo",
    none: 'Lokhu kusakaza akunayo ingobo ("Gcina ingobo" wawuvaliwe, noma akukho okurekhodiwe).',
  },
  create: {
    title: "Dala ukusakaza",
    titleLabel: "Isihloko",
    schedule: "Hlelela kamuva",
    when: "Iqala ngo",
    submit: "Dala ukusakaza",
    submitScheduled: "Hlela ukusakaza",
  },
  edit: {
    audienceOnWeb: "Leli qembu lababukeli (isiyingi, abangani abaseduze) lishintshwa kuwebhu.",
  },
  publish: {
    methodLead: "Sakaza bukhoma usuka kule nhlelo, noma sebenzisa i-OBS noma enye isofthiwe yokusakaza.",
    app: "Kusuka kule nhlelo",
    denied: "Ukufinyelela kwekhamera nemakrofoni kuvaliwe. Hlola izilungiselelo zobumfihlo zekhompyutha yakho",
    unsupported: "Lolu hlelo alukwazi ukusakaza lusuka ohlelweni. Sebenzisa i-OBS noma enye isofthiwe yokusakaza",
    keepOpen:
      "Gcina leli windi livuliwe. Ukushintshela ekusazeni okunye noma ukuvala uhlelo kuyamisa ukuthumela.",
  },
  stream: {
    goLive: "Sakaza bukhoma",
    end: "Qeda ukusakaza",
    endConfirm: "Qeda ukusakaza? Ababukeli bayaziswa, futhi akunakuphinda kuqalwe.",
    cancel: "Khansela ukusakaza",
    cancelConfirm: "Khansela lokhu kusakaza? Kuyasuswa ohlelweni.",
    openPage: "Vula ikhasi lokubuka kusiphequluli sakho",
  },
  stats: {
    label: "Manje",
    viewers: "Ababukayo",
    peak: "Okuphakeme kakhulu",
    likes: "Okuthandiwe",
    gifts: "Izipho",
    giftCoins: "Izinhlamvu zemali ezingu-{{formatted}}",
    uptime: "Isikhathi sokusebenza",
  },
  chat: {
    slowMode: "Imodi ehamba kancane",
    unpin: "Susa iphini",
    unpinned: "Iphini lisusiwe",
  },
  confirm: {
    yes: "Yebo",
    no: "Hhayi manje",
  },
} satisfies Strings<typeof ja>;
