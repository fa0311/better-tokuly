import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Sasaza ngqo usuka kwikhompyutha yakho!",
    lead: "Qhuba usasazo lwakho ecaleni kwe-OBS uze ujonge incoko. Ngena ngeakhawunti yakho ye-Tokuly ukuze uqalise.",
    start: "Ngena ngesiphequluli sakho",
    starting: "Kuyalungiselelwa…",
    codeTitle: "Vuma le khowudi kwisiphequluli sakho",
    codeLead:
      "Isiphequluli sakho sivula iphepha lokuvuma le-Tokuly. Ukuba libonisa ikhowudi efanayo, cofa u-“Vuma”.",
    codeLabel: "Ikhowudi yokuqinisekisa",
    openAgain: "Vula isiphequluli kwakhona",
    copyLink: "Khuphela ikhonkco",
    linkCopied: "Ikhonkco likhutshelwe!",
    waiting: "Kulindelwe ukuvuma kwakho…",
    expiresIn: "Iphelelwa emva kwe-{{minutes}} min",
    cancel: "Rhoxisa",
    denied: "Ukungena kwaliwe. Ukuba wakuqala wena, zama kwakhona.",
    expired: "Ikhowudi iphelelwe lixesha. Nceda uqale kwakhona.",
    failed: "Awukwazanga ukungena. Jonga uxhulumaniso lwakho uze uzame kwakhona.",
    notRemembered:
      "Isitshixo sekhompyutha asifumaneki, ngoko kuya kufuneka ungene kwakhona ngaxesha elizayo.",
    safety: "Ungaze wabelane ngekhowudi. Isiphequluli sakho kuphela esikungenisayo.",
  },
  server: {
    title: "Yeyiphi iseva?",
    lead: "Nabani na angaqhuba iseva ye-Tokuly. Faka idilesi yeyakho (umzekelo tokuly.example).",
    label: "Idilesi yeseva",
    submit: "Qhagamshela kule seva",
    checking: "Ijonga iseva…",
    change: "Tshintsha iseva",
    back: "Buyela",
    invalid:
      "Oku akubonakali ngathi yidilesi. Yifake njenge tokuly.example okanye https://tokuly.example.",
    insecure: "Kunokusetyenziswa iiseva ze-https kuphela. Jonga ukuba idilesi iqala nge-https://.",
    unreachable:
      "Awukwazanga ukufikelela kwiserver. Jonga ukuba idilesi yeyeseva ye-Tokuly kwaye ukwi-intanethi.",
    notTokuly: "Oku akubonakali ngathi yiseva ye-Tokuly. Jonga idilesi.",
    notKept: "Awukwazanga ukuyigcina iseva. Qala kwakhona i-app uze uzame kwakhona.",
  },
  views: {
    label: "Ukubukela",
  },
  overlays: {
    urlHidden: "(ifihliwe — cofa ukuze ubone)",
    previewLead:
      "Xa igciniwe, oku kubonisa iwijethi kanye njengoko i-OBS iza kubonisa. Izilumkiso zovavanyo nazo zivela apha.",
    previewElsewhere:
      "I-URL yale wijethi ikhomba kwenye indawo kunale seva uyikhethileyo, ngoko ayiboniswa apha.",
  },
  account: {
    signOut: "Phuma",
    signedInAs: "Ungene njengo-{{name}}",
  },
  streams: {
    title: "Usasazo",
    empty: "Akukho sasazo okwangoku. Qala enye ngo-“Yenza usasazo”!",
    noChannelTitle: "Yenza isitishi kuqala!",
    noChannelBody: "Usasaza usuka kwisitishi. Kuthatha imizuzwana engama-30 kwiwebhu.",
    openWeb: "Yenza enye kwiwebhu",
    reload: "Layisha kwakhona",
    pick: "Khetha usasazo ngasekhohlo",
    pickLead: "Isitshixo sosasazo, incoko namanani asebukhoma abonakala apha.",
  },
  monitor: {
    title: "Oko ababukeli bakufumanayo",
    lead: "Idlalwa kwiseva yemidiya ngendlela ababukeli abadlala ngayo. Jonga ukuba umfanekiso nesandi ziyafika, nokuba zingaphi na emva.",
    connecting: "Kulindelwe umfanekiso…",
    transport: "Ukudlala",
    webrtc: "Ukulibaziseka okuncinci (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Ababukeli babukela ngokulibaziseka okuncinci",
    viewersHls: "Ababukeli babukela nge-HLS",
  },
  archive: {
    title: "Ugcino",
    readyLead: "Yibukele kwiwebhu, kunye nencoko ephindwa ecaleni kwayo.",
    watch: "Bukela ugcino",
    none: 'Olu sasazo alunalo ugcino ("Gcina ugcino" lalicimile, okanye akukho nto yarekhodwayo).',
  },
  create: {
    title: "Yenza usasazo",
    titleLabel: "Isihloko",
    schedule: "Cwangcisela kamva",
    when: "Iqala ngo-",
    submit: "Yenza usasazo",
    submitScheduled: "Cwangcisa usasazo",
  },
  edit: {
    audienceOnWeb: "Eli qela lababukeli (isangqa, abahlobo abasondeleyo) litshintshwa kwiwebhu.",
  },
  publish: {
    methodLead: "Sasaza ngqo kule app, okanye sebenzisa i-OBS okanye enye inkqubo yokubhala.",
    app: "Kule app",
    denied: "Ukufikelela kwikhamera nakwimakrofoni kucimile. Jonga iisetingi zobumfihlo zekhompyutha yakho",
    unsupported: "Le nkqubo ayinakusasaza kwi-app. Sebenzisa i-OBS okanye enye inkqubo yokubhala",
    keepOpen:
      "Gcina eli festile livuliwe. Ukutshintshela kolunye usasazo okanye ukuvala i-app kuyamisa ukuthumela.",
  },
  stream: {
    goLive: "Sasaza ngqo",
    end: "Phelisa usasazo",
    endConfirm: "Phelisa usasazo? Ababukeli bayaziswa, kwaye alinakuqalwa kwakhona.",
    cancel: "Rhoxisa usasazo",
    cancelConfirm: "Rhoxisa olu sasazo? Liphuma kwishedyuli.",
    openPage: "Vula iphepha lokubukela kwisiphequluli sakho",
  },
  stats: {
    label: "Ngoku nje",
    viewers: "Babukela",
    peak: "Incopho",
    likes: "Izithando",
    gifts: "Izipho",
    giftCoins: "{{formatted}} iingqekembe",
    uptime: "Ixesha lokusebenza",
  },
  chat: {
    slowMode: "Indlela ecothayo",
    unpin: "Susa ukuphina",
    unpinned: "Kususiwe ukuphina",
  },
  confirm: {
    yes: "Ewe",
    no: "Hayi okwangoku",
  },
} satisfies Strings<typeof ja>;
