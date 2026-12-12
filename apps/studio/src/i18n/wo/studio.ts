import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Tambali direk ci sa ordinateur!",
    lead: "Doxal sa live jege OBS te xool waxtaan bi. Dugg ak sa kontu Tokuly ngir tambali.",
    start: "Dugg ak sa browser",
    starting: "Mungi waajal…",
    codeTitle: "Nangu kod bii ci sa browser",
    codeLead:
      "Sa browser dina ubbi xëtu nangu bu Tokuly. Bu mu wone kod bu méng, tap “Nangu”.",
    codeLabel: "Kodu dëggal",
    openAgain: "Ubbi browser bi waat",
    copyLink: "Duppi lëkkalekaay",
    linkCopied: "Lëkkalekaay bi duppi na!",
    waiting: "Mungi xaar sa nangu…",
    expiresIn: "Dina dogu ci {{minutes}} min",
    cancel: "Neenal",
    denied: "Ñu bañ na dugg bi. Bu yaw moo ko tambali, jéematal.",
    expired: "Kod bi dogu na. Tambalil waat.",
    failed: "Dugg antuwul. Seetal sa jokkoo te jéematal.",
    notRemembered:
      "Keychainu ordinatëur bii amul, kon dina laaj nga dugg waat ci saa yu nekk.",
    safety: "Bul séddoo kod bi mukk. Sa browser rekk moo lay duggal.",
  },
  server: {
    title: "Ban server?",
    lead: "Képp ku bëgg mën a am serveru Tokuly. Dugal sa adres (ci misaal tokuly.example).",
    label: "Adresu server bi",
    submit: "Jokkoo ak server bii",
    checking: "Mungi seet server bi…",
    change: "Soppi server",
    back: "Dellu",
    invalid:
      "Lii mel na ni du adres. Dugal ni tokuly.example walla https://tokuly.example.",
    insecure: "Server yu https rekk lañu mana jëfandikoo. Seetal adres bi dina tambali ak https://.",
    unreachable:
      "Jotunu server bi. Seetal adres bi muu di bu Tokuly te nga am jokkoo.",
    notTokuly: "Lii mel na ni du serveru Tokuly. Seetal adres bi.",
    notKept: "Dencunu server bi. Tambalil aplikasiõŋ bi te jéematal.",
  },
  views: {
    label: "Wone yi",
  },
  overlays: {
    urlHidden: "(Ñu denc ko — tap wone ngir ko gis)",
    previewLead:
      "Bu ñu ko denc, fii dina wone widget bi ni OBS koy wone. Xamal yu jéem itam dinañu feeñ fii.",
    previewElsewhere:
      "URLu widget bii dina jëm fu dul server bi nga tànn, kon du feeñ fii.",
  },
  account: {
    signOut: "Génne",
    signedInAs: "Dugg na ni {{name}}",
  },
  streams: {
    title: "Live yi",
    empty: "Amul live ba tey. Tambalil ak “Sos live”!",
    noChannelTitle: "Sosal sànal njëkk!",
    noChannelBody: "Ci sànal lañuy tambali live. Dina la 30 sim ci web.",
    openWeb: "Sos ko ci web",
    reload: "Wëlbati waat",
    pick: "Tànnal live ci wetu guche",
    pickLead: "Caabiu live bi, waxtaan bi ak lim yi dinañu feeñ fii.",
  },
  monitor: {
    title: "Li ñiy xool jot",
    lead: "Yebbi nañu ko ci serveru media ni ñiy xool koy yebbi. Seetal nataal bi ak cocci bi jot nañu, ak ñaata lañu des ci gannaaw.",
    connecting: "Mungi xaar nataal bi…",
    transport: "Yebbi",
    webrtc: "Gannaaw bu néew (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Ñiy xool dinañu ko xool ak gannaaw bu néew",
    viewersHls: "Ñiy xool dinañu ko xool ci HLS",
  },
  archive: {
    title: "Dencukaay",
    readyLead: "Xoolal ko ci web, waxtaan bi ànd ak moom.",
    watch: "Xool dencukaay bi",
    none: 'Live bii amul dencukaay ("Dencal" téjul, walla dara nekkul).',
  },
  create: {
    title: "Sos live",
    titleLabel: "Tur",
    schedule: "Tànnal jamono ci kanam",
    when: "Dina tambali ci",
    submit: "Sos live",
    submitScheduled: "Tànnal live",
  },
  edit: {
    audienceOnWeb: "Ñiy mana ko gis (circle, xarit yi gën a jege) dinañu leen soppi ci web.",
  },
  publish: {
    methodLead: "Tambali live ci biir aplikasiõŋ bi, walla jëfandikoo OBS walla encodeur bu nekk.",
    app: "Ci biir aplikasiõŋ bi",
    denied: "Nanguwul kamera ak mikro. Seetal tànneefi sutura ci sa ordinateur",
    unsupported: "Sistem bii manul yónnee ci biir aplikasiõŋ bi. Jëfandikoo OBS walla encodeur bu nekk",
    keepOpen:
      "Bàyyil xët bii ubbeeku. Bu nga soppii live beneen walla tëj aplikasiõŋ bi, yónnee bi dina tax.",
  },
  stream: {
    goLive: "Tambali live",
    end: "Tëj live bi",
    endConfirm: "Tëj live bi? Ñiy xool dinañu ko xam, te maneesu ko tambalil waat.",
    cancel: "Neenal live bi",
    cancelConfirm: "Neenal live bii? Dina génn ci planing bi.",
    openPage: "Ubbi xëtu xool bi ci sa browser",
  },
  stats: {
    label: "Leegi rekk",
    viewers: "Ñiy xool",
    peak: "Limu kawe",
    likes: "Bëgg yi",
    gifts: "Kado yi",
    giftCoins: "{{formatted}} xaalis",
    uptime: "Diiru live bi",
  },
  chat: {
    slowMode: "Dox bu yàkkam",
    unpin: "Dindi wëkk bi",
    unpinned: "Dindi nañu wëkk bi",
  },
  confirm: {
    yes: "Waaw",
    no: "Ba tey",
  },
} satisfies Strings<typeof ja>;
