import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Prědavaj v živom iz svojego desktopa!",
    lead: "Vodaj svoj strěm okolo OBS i slědi čet. Vpiši se so svojim kontom Tokuly, aby načeti.",
    start: "Vpisati se črěz prěgledač",
    starting: "Prigotovjenje…",
    codeTitle: "Odobri tutoj kod v svojem prěgledaču",
    codeLead:
      "Tvoj prěgledač otvorjaje stranicu odobrenja Tokuly. Ako pokazuje toj samy kod, natisni „Odobriti“.",
    codeLabel: "Kod potvrdženja",
    openAgain: "Otvoriti prěgledač iznovo",
    copyLink: "Kopirovati link",
    linkCopied: "Link kopirovany!",
    waiting: "Čekanje na tvoje odobrenje…",
    expiresIn: "Iztekaje za {{minutes}} min",
    cancel: "Otměniti",
    denied: "Vpisanje bylo odkazano. Ako ty jego načal jesi, pokušaj iznovo.",
    expired: "Kod iztekl. Prosim, načni iznovo.",
    failed: "Ne moglo se vpisati. Prověri svoju svez i pokušaj iznovo.",
    notRemembered:
      "Ključnica tutogo kompjutera ne jest dostupna, tomu trěba bude vpisati se iznovo slědujuči raz.",
    safety: "Nikogda ne děli kod. Samo tvoj vlastny prěgledač vpisuje tebe.",
  },
  server: {
    title: "Ktory server?",
    lead: "Ktorykoli može voditi server Tokuly. Vpiši adres svojego (napr. tokuly.example).",
    label: "Adres servera",
    submit: "Svezati se s tutym serverom",
    checking: "Prověrka servera…",
    change: "Izměniti server",
    back: "Nazad",
    invalid:
      "To ne izgledaje kako adres. Vpiši jego kako tokuly.example abo https://tokuly.example.",
    insecure: "Samo https servery mogut byti koristane. Prověri, že adres načinaje se s https://.",
    unreachable:
      "Ne moglo se dostignuti server. Prověri, že adres jest server Tokuly i že jesi online.",
    notTokuly: "To ne izgledaje kako server Tokuly. Prověri adres.",
    notKept: "Ne moglo se sohraniti server. Restartuj aplikaciju i pokušaj iznovo.",
  },
  views: {
    label: "Pogledy",
  },
  overlays: {
    urlHidden: "(skryto — natisni pokazati, aby viděti)",
    previewLead:
      "Poslě sohranjenja to pokazyvaje widget točno tako, kako OBS bude jego pokazati. Testove alerty pojavęt se tu takože.",
    previewElsewhere:
      "URL tutogo widgeta ukazyvaje na ino město, než server, ktory ty izbral jesi, tomu ne pokazyvaje se tu.",
  },
  account: {
    signOut: "Izpisati se",
    signedInAs: "Vpisany kako {{name}}",
  },
  streams: {
    title: "Strěmy",
    empty: "Ješče nemaje strěmov. Načni jednogo s „Stvoriti strěm“!",
    noChannelTitle: "Prvo sdělaj kanal!",
    noChannelBody: "Ty prědavaješ iz kanala. To beret 30 sekund na webu.",
    openWeb: "Sdělati jego na webu",
    reload: "Načitati iznovo",
    pick: "Izberi strěm vlěvo",
    pickLead: "Jego ključ strěma, čet i žive čisla pokazyvajut se tu.",
  },
  monitor: {
    title: "Čto dostavajut gledatelji",
    lead: "Igrano iz media-servera tako, kako gledatelji to igrajut. Prověri, že obraz i zvuk prihodęt, i koliko pozdno sut.",
    connecting: "Čekanje na obraz…",
    transport: "Igranje",
    webrtc: "Nizka latencija (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Gledatelji gledajut v nizkoj latenciji",
    viewersHls: "Gledatelji gledajut črěz HLS",
  },
  archive: {
    title: "Arhiv",
    readyLead: "Gledaj jego na webu, s četom povtorjenym okolo njega.",
    watch: "Gledati arhiv",
    none: 'Tutoj strěm ne imaje arhiva („Držati arhiv“ bylo izključeno, abo ničto ne bylo zapisano).',
  },
  create: {
    title: "Stvoriti strěm",
    titleLabel: "Nazva",
    schedule: "Planovati na pozdněje",
    when: "Načinaje se v",
    submit: "Stvoriti strěm",
    submitScheduled: "Planovati strěm",
  },
  edit: {
    audienceOnWeb: "Tuta publika (krug, blizki prijatelji) izměnjaje se na webu.",
  },
  publish: {
    methodLead: "Prědavaj prěmo iz tutoj aplikacije, abo koristi OBS abo iny enkoder.",
    app: "Iz tutoj aplikacije",
    denied: "Dostup k kamerě i mikrofonu jest izključen. Prověri nastavjenja privatnosti svojego kompjutera",
    unsupported: "Tuta sistema ne može prědavati iz aplikacije. Koristi OBS abo iny enkoder",
    keepOpen:
      "Drži tuto okno otvoreno. Prěključenje na iny strěm abo zatvorenje aplikacije ostanovi posylanje.",
  },
  stream: {
    goLive: "Prědavati v živom",
    end: "Skončiti strěm",
    endConfirm: "Skončiti strěm? Gledatelji budut skazani, i to ne može byti vozobnovjeno.",
    cancel: "Otměniti strěm",
    cancelConfirm: "Otměniti tutoj strěm? On izide iz raspisa.",
    openPage: "Otvoriti stranicu gledanja v prěgledaču",
  },
  stats: {
    label: "Tutčas",
    viewers: "Gledajut",
    peak: "Pik",
    likes: "Ljubjenja",
    gifts: "Dary",
    giftCoins: "{{formatted}} monet",
    uptime: "Vrěmę v efiru",
  },
  chat: {
    slowMode: "Pomalny režim",
    unpin: "Odkrepi",
    unpinned: "Odkrepljeno",
  },
  confirm: {
    yes: "Da",
    no: "Ne tutčas",
  },
} satisfies Strings<typeof ja>;
