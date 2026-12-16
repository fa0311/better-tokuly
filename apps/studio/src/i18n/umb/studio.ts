import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Tangisa kumbala yove wa computador!",
    lead:
      "Tangisa utangiso wove kankwa la OBS, utale okati. Lipita mu akautu yove ya Tokuly oco u tangise.",
    start: "Lipita mu navegador",
    starting: "Kupepela…",
    codeTitle: "Tambula oco kodi mu navegador yove",
    codeLead:
      "Navegador yove ya yula ipapa ya Tokuly. Nga ya talisa o kodi umwe wawo, pumba “Tambula”.",
    codeLabel: "Kodi yoku tambulula",
    openAgain: "Yula navegador vali",
    copyLink: "Kopa o linki",
    linkCopied: "Linki ya kopiwa!",
    waiting: "Ku kala oku tambululwa…",
    expiresIn: "Yamana mu {{minutes}} min",
    cancel: "Kansela",
    denied: "Okupita kwa tambululwa. Nga wa sungila yoove, linga vali.",
    expired: "O kodi ya mana. Sungila vali.",
    failed: "Ka wa pitile. Tala okukongela kove, linga vali.",
    notRemembered:
      "O chaveiro wa kumbala yove ka u kala, oco u pinga okupita vali oku kaya.",
    safety: "Ka u songisi o kodi kumwe. Nove navegador yove wo pitika.",
  },
  server: {
    title: "Servidor uipi?",
    lead: "Wowo o linga servidor wa Tokuly. Linga ndireso yove ya wo (nga tokuly.example).",
    label: "Ndireso ya servidor",
    submit: "Kuya ku servidor wou",
    checking: "Ku tala servidor…",
    change: "Linga servidor ukuwo",
    back: "Ku kaya",
    invalid:
      "Ka kusokela ndireso. U linge nga tokuly.example nga https://tokuly.example.",
    insecure: "Servidor wa https lika wo tambululwa. Tala ndireso ya sokela la https://.",
    unreachable:
      "Ka wa kwanjisile servidor. Tala ndireso ya wo ya Tokuly, olo o kala online.",
    notTokuly: "Ou ka u kala servidor wa Tokuly. Tala ndireso.",
    notKept: "Ka wa songwile servidor. Sungila app vali, linga vali.",
  },
  views: {
    label: "Ovitaliso",
  },
  overlays: {
    urlHidden: "(ya solwa — pumba u talise o u wene)",
    previewLead:
      "Nga wa songa, o widgeti u talisiwa ndeci OBS u u talisa. Ovioa vya tesita o vi talisa apa.",
    previewElsewhere:
      "URL ya widgeti wou ya kombela kwa servidor ukuwo, oco ka i talisiwi apa.",
  },
  account: {
    signOut: "Kutunda",
    signedInAs: "Wa pitile wa {{name}}",
  },
  streams: {
    title: "Utangiso",
    empty: "Ka kuna utangiso. Tangisa umwe la “Linga utangiso”!",
    noChannelTitle: "Linga o canal katiali!",
    noChannelBody: "U tangisa mu canal. Ci linga mu web mu 30 sekondi.",
    openWeb: "Linga wo mu web",
    reload: "Linga vali",
    pick: "Linga utangiso ku nanzi",
    pickLead: "O ushungo wa wo, okati olo ovilinga vya kala vi talisiwa apa.",
  },
  monitor: {
    title: "Viya veyila ovatali",
    lead: "Vi tangisiwa kuminyi ovo va tangisa. Tala vina vya veta olo vya yukila, olo u pinga ukalu.",
    connecting: "Ku kala ovitaliso…",
    transport: "Oku tangisa",
    webrtc: "Ukalu wa putuka (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Ovatali va tala la ukalu wa putuka",
    viewersHls: "Ovatali va tala mu HLS",
  },
  archive: {
    title: "Usungilo",
    readyLead: "U tale mu web, okati ka pingwa kankwa.",
    watch: "Tala usungilo",
    none: 'Utangiso wou ka u na usungilo ("Tepa usungilo" ka wa kala, nga ka kwa tepiwa).',
  },
  create: {
    title: "Linga utangiso",
    titleLabel: "Unyamo",
    schedule: "Tanga o wola wa kaya",
    when: "U tangisa okeye",
    submit: "Linga utangiso",
    submitScheduled: "Tanga utangiso",
  },
  edit: {
    audienceOnWeb: "Ovatali vava (elinga, akamba vakuapo) va pingiwa mu web.",
  },
  publish: {
    methodLead: "Tangisa mu app yiyi, nga u linga OBS nga encoder ukuwo.",
    app: "Mu app yiyi",
    denied: "Okati ka kamera olo microphone ka vi tambululwa. Tala ovilinga vya privacidade vya kumbala yove",
    unsupported: "O sisi yiyi ka yi tumbika oku tangisa mu app. Linga OBS nga encoder ukuwo",
    keepOpen:
      "Kala la windo yiyi ya yula. Nga u pinga mu utangiso ukuwo nga u yula app, oku tuma ku mana.",
  },
  stream: {
    goLive: "Tangisa",
    end: "Mana utangiso",
    endConfirm: "U mana utangiso? Ovatali va lomboluelwa, ka u pingiwapo.",
    cancel: "Kansela utangiso",
    cancelConfirm: "U kansela utangiso wou? Ka u kala vali mu nzila ya kutanga.",
    openPage: "Yula ipapa yo kutala mu navegador yove",
  },
  stats: {
    label: "Olo hano",
    viewers: "Ku tala",
    peak: "Ukulu",
    likes: "Oku sola",
    gifts: "Ovipe",
    giftCoins: "{{formatted}} moeda",
    uptime: "Ukalu wa utangiso",
  },
  chat: {
    slowMode: "Oku pinga kwaluha",
    unpin: "Kutunda o ku kola",
    unpinned: "Ku tundwa o ku kola",
  },
  confirm: {
    yes: "Ee",
    no: "Kamba",
  },
} satisfies Strings<typeof ja>;
