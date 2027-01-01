import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Mont war-eeun eus ho purev!",
    lead: "Kasit ho skignadenn e-kichen OBS ha dalc'hit ur sell war ar flap. Kevreit gant ho kont Tokuly evit kregiñ.",
    start: "Kevreañ gant ho merdeer",
    starting: "O prientiñ…",
    codeTitle: "Aprouit ar c'hod-mañ en ho merdeer",
    codeLead:
      "Ho merdeer a zigor pajenn aprouiñ Tokuly. Ma tiskouez ar memes kod, pouezit war “Aprouiñ”.",
    codeLabel: "Kod kadarnaat",
    openAgain: "Digeriñ ar merdeer en-dro",
    copyLink: "Eilañ al liamm",
    linkCopied: "Liamm eilet!",
    waiting: "O c'hortoz hoc'h aprouadur…",
    expiresIn: "A ya d'e dermen a-benn {{minutes}} mun",
    cancel: "Nullañ",
    denied: "Nac'het eo bet ar c'hevreadur. Ma'z eo bet kroget ganeoc'h, klaskit en-dro.",
    expired: "Aet eo ar c'hod d'e dermen. Krogit en-dro mar plij.",
    failed: "N'haller ket kevreañ. Gwiriit ho kevreadenn ha klaskit en-dro.",
    notRemembered:
      "N'eo ket hegerz troc'hañ alc'hwez an urzhiataer-mañ, setu ho po ezhomm da gevreañ en-dro ar wech a zeu.",
    safety: "Na rannit morse ar c'hod. Nemet ho merdeer deoc'h-c'hwi a gevre ac'hanoc'h.",
  },
  server: {
    title: "Peseurt servijer?",
    lead: "N'eus forzh piv a c'hall lakaat da vont ur servijer Tokuly. Lakait chomlec'h ho hini (da sk. tokuly.example).",
    label: "Chomlec'h ar servijer",
    submit: "Kevreañ ouzh ar servijer-mañ",
    checking: "O wiriañ ar servijer…",
    change: "Cheñch servijer",
    back: "Distreiñ",
    invalid:
      "Ne seblant ket bezañ ur chomlec'h. Lakait anezhañ evel tokuly.example pe https://tokuly.example.",
    insecure: "Nemet servijerioù https a c'hall bezañ implijet. Gwiriit e krog ar chomlec'h gant https://.",
    unreachable:
      "N'haller ket tizhout ar servijer. Gwiriit eo chomlec'h ur servijer Tokuly hag emaoc'h enlinenn.",
    notTokuly: "Ne seblant ket bezañ ur servijer Tokuly. Gwiriit ar chomlec'h.",
    notKept: "N'haller ket enrollañ ar servijer. Adloc'hit an arload ha klaskit en-dro.",
  },
  views: {
    label: "Gwelioù",
  },
  overlays: {
    urlHidden: "(kuzhet — pouezit war diskouez evit e welet)",
    previewLead:
      "Ur wech enrollet, e tiskouez an dra-mañ ar widjed rik-rak evel ma raio OBS. An alertennoù amprouiñ a zeu war wel amañ ivez.",
    previewElsewhere:
      "URL ar widjed-mañ a benn d'ul lec'h all eget ar servijer ho peus dibabet, setu n'eo ket diskouezet amañ.",
  },
  account: {
    signOut: "Digevreañ",
    signedInAs: "Kevreet evel {{name}}",
  },
  streams: {
    title: "Skignadennoù",
    empty: "Skignadenn ebet c'hoazh. Krogit unan gant “Krouiñ ur skignadenn”!",
    noChannelTitle: "Grit ur chadenn da gentañ!",
    noChannelBody: "Mont a rit war-eeun eus ur chadenn. Kemer a ra 30 eilenn war ar web.",
    openWeb: "Ober unan war ar web",
    reload: "Kargañ en-dro",
    pick: "Dibabit ur skignadenn a-gleiz",
    pickLead: "E alc'hwez skignañ, ar flap hag an niveroù war-eeun a zeu war wel amañ.",
  },
  monitor: {
    title: "Ar pezh a resev ar selletourien",
    lead: "Lennet eus ar servijer media evel ma lenn ar selletourien. Gwiriit e teu skeudenn ha son, ha pegen pell war-dreñv emaint.",
    connecting: "O c'hortoz ar skeudenn…",
    transport: "Lenn",
    webrtc: "Dale izel (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Ar selletourien a sell en dale izel",
    viewersHls: "Ar selletourien a sell dre HLS",
  },
  archive: {
    title: "Diell",
    readyLead: "Sellet outañ war ar web, gant adlenn ar flap a-gostez dezhañ.",
    watch: "Sellet ouzh an diell",
    none: 'N\'eus diell ebet gant ar skignadenn-mañ ("Mirout un diell" a oa lazhet, pe n\'eus bet enrollet netra).',
  },
  create: {
    title: "Krouiñ ur skignadenn",
    titleLabel: "Titl",
    schedule: "Steuñviñ evit diwezhatoc'h",
    when: "A grog da",
    submit: "Krouiñ ur skignadenn",
    submitScheduled: "Steuñviñ ar skignadenn",
  },
  edit: {
    audienceOnWeb: "Ar selleien-mañ (ur c'helc'h, mignoned tost) a vez kemmet war ar web.",
  },
  publish: {
    methodLead: "Mont war-eeun diouzhtu eus an arload-mañ, pe implijout OBS pe un enkoder all.",
    app: "Eus an arload-mañ",
    denied: "Lazhet eo moned ar c'hamera hag ar mikrofon. Gwiriit arventennoù prevezded hoc'h urzhiataer",
    unsupported: "N'hall ket ar reizhiad-mañ skignañ eus an arload. Implijit OBS pe un enkoder all",
    keepOpen:
      "Dalc'hit ar prenestr-mañ digor. Mont da ur skignadenn all pe serriñ an arload a baouez ar c'has.",
  },
  stream: {
    goLive: "Mont war-eeun",
    end: "Echuiñ ar skignadenn",
    endConfirm: "Echuiñ ar skignadenn? Lâret e vo d'ar selletourien, ha n'hall ket bezañ adkroget.",
    cancel: "Nullañ ar skignadenn",
    cancelConfirm: "Nullañ ar skignadenn-mañ? Mont a ra kuit eus ar steuñvadur.",
    openPage: "Digeriñ ar bajenn sellet en ho merdeer",
  },
  stats: {
    label: "Bremañ",
    viewers: "O sellet",
    peak: "Uc'hek",
    likes: "Plijadurioù",
    gifts: "Profoù",
    giftCoins: "{{formatted}} pezh",
    uptime: "Pad enlinenn",
  },
  chat: {
    slowMode: "Mod gorrek",
    unpin: "Dispilhennañ",
    unpinned: "Dispilhennet",
  },
  confirm: {
    yes: "Ya",
    no: "Ket bremañ",
  },
} satisfies Strings<typeof ja>;
