import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Desktop-a live ja-n!",
    lead: "OBS-nagi stream calə əŋ chat tsək. Suru gə-nəi Tokuly account-mi sign in gə.",
    start: "Browser-mi sign in gə",
    starting: "Taiyar gəi-n…",
    codeTitle: "Browser-wei i code manjur gə",
    codeLead:
      "Browser Tokuly-əi manjur page kʰol-n. Uhi code dekʰ-da “Approve” dabə.",
    codeLabel: "Pakka code",
    openAgain: "Browser pʰer kʰol",
    copyLink: "Link copy gə",
    linkCopied: "Link copy-da!",
    waiting: "Təi manjur-əi intəzar…",
    expiresIn: "{{minutes}} minet-wei ant bən-n",
    cancel: "Rok",
    denied: "Sign in na gə-da. Tə aphi suru gə-da ho-da pʰer tsək.",
    expired: "Code-əi samay ant-da. Pʰer suru gə.",
    failed: "Sign in gəi-n gipai-da. Connection tsək əŋ pʰer tsək.",
    notRemembered:
      "I computer-əi keychain gəi-n, pʰer choti pʰer sign in gə-n darkar.",
    safety: "Code kəsəi-da nəi də. Təi aphi browser matra sign in gə-n.",
  },
  server: {
    title: "Kɔn server?",
    lead: "Ɔmbə-n pani Tokuly server calə-n gipai-n. Aphi server-əi thəgana likʰ (jəstə tokuly.example).",
    label: "Server thəgana",
    submit: "I server-sit jor-n",
    checking: "Server tsək-i dai-n…",
    change: "Server badəl",
    back: "Pʰer",
    invalid:
      "I thəgana-mi nəi dekʰ-n. tokuly.example ya https://tokuly.example jəstə likʰ.",
    insecure: "https server matra gipai-n. Thəgana https://-mi suru ho-da tsək.",
    unreachable:
      "Server tak pʰuc gəi-n gipai-da. Thəgana Tokuly server ho-da əŋ online ho-da tsək.",
    notTokuly: "I Tokuly server-mi nəi dekʰ-n. Thəgana tsək.",
    notKept: "Server save gəi-n gipai-da. App pʰer suru gə əŋ pʰer tsək.",
  },
  views: {
    label: "Drisya-nu",
  },
  overlays: {
    urlHidden: "(lukə-da — tsək-nəi 'tsək' dabə)",
    previewLead:
      "Save gə-da pʰer, i widget OBS-mi jəstə dekʰ-n uhi dekʰ-n. Test alert pani i wei dekʰ-n.",
    previewElsewhere:
      "I widget-əi URL tə tsun-da server-bahir ho, islagi i wei nəi dekʰ-n.",
  },
  account: {
    signOut: "Sign out",
    signedInAs: "{{name}}-mi sign in-da",
  },
  streams: {
    title: "Stream-nu",
    empty: "Abə stream gəi-n. “Stream bənə”-mi suru gə!",
    noChannelTitle: "Pəila channel bənə!",
    noChannelBody: "Channel-a live ja-n gipai-n. Web-wei 30 sekend lag-n.",
    openWeb: "Web-wei bənə",
    reload: "Pʰer load gə",
    pick: "Baya-a stream tsun",
    pickLead: "I-əi stream key, chat əŋ live ank i wei dekʰ-n.",
  },
  monitor: {
    title: "Viewer kə tsək-n",
    lead: "Media server-a viewer jəstə calə-n uhi calə-n. Təswir əŋ awaz aba-n əŋ kati pʰer dai-n tsək.",
    connecting: "Təswir-əi intəzar…",
    transport: "Playback",
    webrtc: "Kam deri (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Viewer kam deri-wei tsək-i dai-n",
    viewersHls: "Viewer HLS-mi tsək-i dai-n",
  },
  archive: {
    title: "Archive",
    readyLead: "Web-wei tsək, chat replay-nagi.",
    watch: "Archive tsək",
    none: 'I stream-əi archive gəi-n ("Archive rəkʰ" band-da, ya kici record gəi-n).',
  },
  create: {
    title: "Stream bənə",
    titleLabel: "Sirsak",
    schedule: "Pʰer-əi lagi samay rəkʰ",
    when: "Suru bən-n",
    submit: "Stream bənə",
    submitScheduled: "Stream samay rəkʰ",
  },
  edit: {
    audienceOnWeb: "I audience (ghera, nagi-c saathi) web-wei badəl-n gipai-n.",
  },
  publish: {
    methodLead: "I app-a sidʰa live ja-n, ya OBS ya ayi encoder gipai gə.",
    app: "I app-a",
    denied: "Camera əŋ microphone anumati band-da. Computer-əi privacy settings tsək",
    unsupported: "I system app-a broadcast gəi-n gipai-n. OBS ya ayi encoder gipai gə",
    keepOpen:
      "I window khula rəkʰ. Ayi stream-wei ja-da ya app band gə-da pəʈʰə-n rok-n.",
  },
  stream: {
    goLive: "Live ja-n",
    end: "Stream ant gə",
    endConfirm: "Stream ant gə-n? Viewer-da bɔl-n, pʰer suru gəi-n gipai-n.",
    cancel: "Stream rok",
    cancelConfirm: "I stream rok-n? Samay talika-a hat-n.",
    openPage: "Browser-wei tsək-nəi page kʰol",
  },
  stats: {
    label: "Abə",
    viewers: "Tsək-i dai-n",
    peak: "Sab-a dʰer",
    likes: "Like-nu",
    gifts: "Upahar-nu",
    giftCoins: "{{formatted}} coin",
    uptime: "Caləi-n samay",
  },
  chat: {
    slowMode: "Slow mode",
    unpin: "Pin hatə",
    unpinned: "Pin hatə-da",
  },
  confirm: {
    yes: "Ho",
    no: "Abə nəi",
  },
} satisfies Strings<typeof ja>;
