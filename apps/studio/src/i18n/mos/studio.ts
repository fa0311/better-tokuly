import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Sɩɩm f vɩɩm ne fo masin!",
    lead: "Maan f vɩɩm OBS yɛ, n yã gʋls-zĩn yãnda. Kẽ ne f Tokuly kont n sɩɩm.",
    start: "Kẽ ne f navigatɛr",
    starting: "Gʋʋr maanegʋ…",
    codeTitle: "Sɩɩm kodã ne f navigatɛr",
    codeLead:
      "F navigatɛr na loog Tokuly sɩɩm-zĩn. A yã kodã a ta yɛ, tʋm “Sɩɩm”.",
    codeLabel: "Kod naanegʋ",
    openAgain: "Loog navigatɛr yʋnga",
    copyLink: "Kopi liŋk",
    linkCopied: "Liŋk kopi ya!",
    waiting: "Gʋʋr f naanegʋ…",
    expiresIn: "Na baas {{minutes}} min poore",
    cancel: "Yiis",
    denied: "Kẽ pa naan yɛ. Fo toore maan-a yɛ, maan yʋnga.",
    expired: "Kod baas ya. Bareka, sɩɩm yʋnga.",
    failed: "Pa tõog n kẽ yɛ. Yã f rezɛʋ n maan yʋnga.",
    notRemembered:
      "F masin kod-gʋʋr pa be yɛ, daboogo f na le kẽ yʋnga.",
    safety: "F kõn pãɖ kodã abada. F toore navigatɛr bal la kẽna f.",
  },
  server: {
    title: "Server bũ la?",
    lead: "Ned fãa na tõog n maan Tokuly server. Kẽ f server zĩn (wa tokuly.example).",
    label: "Server zĩn",
    submit: "Kẽ ne serverã",
    checking: "Yã serverã…",
    change: "Sõm server",
    back: "Lebg",
    invalid:
      "Wã pa yaa zĩn wa ye. Kẽ wa tokuly.example walla https://tokuly.example.",
    insecure: "Server https bal la tõog tʋʋm. Yã zĩn na sɩɩma ne https://.",
    unreachable:
      "Pa tõog n ta serverã yɛ. Bareka yã zĩn yaa Tokuly server dii, la f be rezɛʋ pʋg.",
    notTokuly: "Wã pa yaa Tokuly server wa ye. Yã zĩn.",
    notKept: "Pa tõog n fãe serverã yɛ. Le sɩɩm app-i n maan yʋnga.",
  },
  views: {
    label: "Yã wɛgsgo",
  },
  overlays: {
    urlHidden: "(solg ya — tʋm Yã n yã)",
    previewLead:
      "A fãe yɛ, wã na yã widgetã wa OBS na yã. Test sɩr-pala me yãna yã.",
    previewElsewhere:
      "Widgetã URL zĩn pa yaa fo serverã zĩn, daboogo pa yãna yã.",
  },
  account: {
    signOut: "Yiis",
    signedInAs: "{{name}} la kẽ ya",
  },
  streams: {
    title: "Vɩɩma",
    empty: "Vɩɩm kay ye. Sɩɩm ne “Naan vɩɩm”!",
    noChannelTitle: "Naan kanalɩ pʋʋma!",
    noChannelBody: "F vɩɩma yii kanalɩ pʋg la. A yʋʋm 30 sekond Web pʋg.",
    openWeb: "Naan-a Web pʋg",
    reload: "Zã yʋnga",
    pick: "Yã vɩɩm ninga gʋsga pʋg",
    pickLead: "A vɩɩm kod, gʋls-zĩn la vɩɩm nimba yãna yã.",
  },
  monitor: {
    title: "Yã-nedba na yã yɛ",
    lead:
      "Tʋʋm ya media server pʋg, wa yã-nedba tʋʋm yɛ. Yã foto la kellgʋ ta ye, la wakat bʋg la be poore.",
    connecting: "Gʋʋr foto…",
    transport: "Yũgʋ",
    webrtc: "Wakat bʋʋg (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Yã-nedba yãna ne wakat bʋʋg",
    viewersHls: "Yã-nedba yãna ne HLS",
  },
  archive: {
    title: "Arkivɩ",
    readyLead: "Yã Web pʋg, gʋls-zĩn me na tʋʋgʋ yɛ.",
    watch: "Yã arkivɩ",
    none: 'Vɩɩmã pa yaa arkivɩ ye ("Tʋʋ arkivɩ" yiis ya, walla pa gʋls ye).',
  },
  create: {
    title: "Naan vɩɩm",
    titleLabel: "Tiitrɩ",
    schedule: "Zã wakat poore",
    when: "Sɩɩm wakat",
    submit: "Naan vɩɩm",
    submitScheduled: "Zã vɩɩm wakat",
  },
  edit: {
    audienceOnWeb: "Yã-nedba wã (zom-gʋldʋ, zom-kʋʋtʋ) sõmna Web pʋg.",
  },
  publish: {
    methodLead: "Sɩɩm vɩɩm yaa appã pʋg, walla tʋʋm OBS walla encoder a toe.",
    app: "Appã pʋg",
    denied: "Kamera la mikrofon loogʋ yiis ya. Yã f masin yĩn-sõm sɛtɛ.",
    unsupported: "Sistemã pa tõog n vɩɩm appã pʋg. Tʋʋm OBS walla encoder a toe.",
    keepOpen:
      "Zã fenɛtɛrã loogʋ. Le tʋgd vɩɩm a toe walla kʋʋl appã, tʋʋmʋ na tã.",
  },
  stream: {
    goLive: "Sɩɩm vɩɩm",
    end: "Baas vɩɩm",
    endConfirm: "Baas vɩɩmã? Yã-nedba na yã sɩr, la pa tõog n le sɩɩm ye.",
    cancel: "Yiis vɩɩm",
    cancelConfirm: "Yiis vɩɩmã? A na yi wakat-zĩn pʋg.",
    openPage: "Loog yã-zĩn f navigatɛr pʋg",
  },
  stats: {
    label: "Bẽe",
    viewers: "Yãnda",
    peak: "Yʋʋga",
    likes: "Nongbo",
    gifts: "Kũnba",
    giftCoins: "{{formatted}} ligdi",
    uptime: "Vɩɩm wakat",
  },
  chat: {
    slowMode: "Gʋʋr mode",
    unpin: "Yiis sʋʋgʋ",
    unpinned: "Sʋʋgʋ yiis ya",
  },
  confirm: {
    yes: "O",
    no: "Pa bẽe",
  },
} satisfies Strings<typeof ja>;
