import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Go layv frɔm yu desktop!",
    lead: "Rɔn yu striim nɛks to OBS ɛn kip wan ay pan di chat. Sayn in wit yu Tokuly akaunt fɔ stat.",
    start: "Sayn in wit yu brauza",
    starting: "De rɛdi…",
    codeTitle: "Aprʊv dis kod na yu brauza",
    codeLead:
      "Yu brauza de opin Tokuly in aprʊv pej. If i sho di sem kod, prɛs “Aprʊv”.",
    codeLabel: "Kɔnfɛmeshɔn kod",
    openAgain: "Opin di brauza bak",
    copyLink: "Kɔpi link",
    linkCopied: "Link dɔn kɔpi!",
    waiting: "De wet fɔ yu aprʊv…",
    expiresIn: "I go ekspayr insay {{minutes}} min",
    cancel: "Kansul",
    denied: "Dɛn rifyus di sayn in. If na yu stat am, tray bak.",
    expired: "Di kod dɔn ekspayr. Plis stat bak.",
    failed: "Nɔ kin sayn in. Chɛk yu kɔnɛkshɔn ɛn tray bak.",
    notRemembered:
      "Dis kɔmpyuta in kichɛn nɔ de, so yu go nid fɔ sayn in bak nɛks tɛm.",
    safety: "Nɛva shɛr di kod. Na yu yon brauza nɔmɔ kin sayn yu in.",
  },
  server: {
    title: "Us sɛva?",
    lead: "Ɛnibɔdi kin rɔn wan Tokuly sɛva. Put yu yon in adrɛs (fɔ ɛgzampul tokuly.example).",
    label: "Sɛva adrɛs",
    submit: "Kɔnɛkt to dis sɛva",
    checking: "De chɛk di sɛva…",
    change: "Chenj sɛva",
    back: "Bak",
    invalid:
      "Dat nɔ gladi wan adrɛs. Put am lɛk tokuly.example ɔ https://tokuly.example.",
    insecure: "Na https sɛva dɛn nɔmɔ yu kin yuz. Chɛk se di adrɛs stat wit https://.",
    unreachable:
      "Nɔ kin rich di sɛva. Chɛk se na Tokuly sɛva in adrɛs ɛn se yu de ɔnlayn.",
    notTokuly: "I nɔ tan lɛk Tokuly sɛva. Chɛk di adrɛs.",
    notKept: "Nɔ kin sev di sɛva. Stat di ap bak ɛn tray bak.",
  },
  views: {
    label: "Vyus",
  },
  overlays: {
    urlHidden: "(i dayd — prɛs sho fɔ si am)",
    previewLead:
      "Wɛntɛm yu sev am, dis de sho di wijɛt jɔs lɛk aw OBS go sho am. Tɛst alɛt dɛn kin apia ya bak.",
    previewElsewhere:
      "Dis wijɛt in URL de pɔynt sɔm ples ɔda dan di sɛva we yu pik, so i nɔ de sho ya.",
  },
  account: {
    signOut: "Sayn awt",
    signedInAs: "Yu dɔn sayn in as {{name}}",
  },
  streams: {
    title: "Striim dɛn",
    empty: "Nɔ striim nɔ de yet. Stat wan wit “Krieta striim”!",
    noChannelTitle: "Mek wan chanɛl bifo!",
    noChannelBody: "Na frɔm wan chanɛl yu de go layv. I tek 30 sɛkɔn na di wɛb.",
    openWeb: "Mek wan na di wɛb",
    reload: "Lod bak",
    pick: "Pik wan striim na di lɛft",
    pickLead: "Yu striim ki, chat ɛn layv nɔmba dɛn go sho ya.",
  },
  monitor: {
    title: "Wetin di vyua dɛn de si",
    lead: "I de ple frɔm di midia sɛva jɔs lɛk aw vyua dɛn de ple am. Chɛk se pikchɔ ɛn sɔn de rich, ɛn aw fa i de slo.",
    connecting: "De wet fɔ di pikchɔ…",
    transport: "Plebak",
    webrtc: "Lɔw laytɛnsi (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Vyua dɛn de wach na lɔw laytɛnsi",
    viewersHls: "Vyua dɛn de wach tru HLS",
  },
  archive: {
    title: "Akayv",
    readyLead: "Wach am na di wɛb, wit di chat de ple bak nɛks am.",
    watch: "Wach di akayv",
    none: 'Dis striim nɔ gɛt akayv ("Kip wan akayv" bin ɔf, ɔ nɔtin nɔ bin rɛkɔd).',
  },
  create: {
    title: "Krieta striim",
    titleLabel: "Taytul",
    schedule: "Arɛnj fɔ lɛta",
    when: "I de stat",
    submit: "Krieta striim",
    submitScheduled: "Arɛnj striim",
  },
  edit: {
    audienceOnWeb: "Dɛn de chenj dis ɔdyɛns (wan sɔkul, klos padi dɛn) na di wɛb.",
  },
  publish: {
    methodLead: "Go layv dayrɛkt frɔm dis ap, ɔ yuz OBS ɔ ɔda ɛnkoda.",
    app: "Frɔm dis ap",
    denied: "Kamra ɛn maykrofon aksɛs dɔn ɔf. Chɛk yu kɔmpyuta in prayvesi sɛtin dɛn",
    unsupported: "Dis sistɛm nɔ kin brodkas frɔm di ap. Yuz OBS ɔ ɔda ɛnkoda",
    keepOpen:
      "Kip dis windo opin. If yu chenj go na ɔda striim ɔ klos di ap, i de stɔp di sɛndin.",
  },
  stream: {
    goLive: "Go layv",
    end: "Ɛnd striim",
    endConfirm: "Ɛnd di striim? Dɛn go tɛl di vyua dɛn, ɛn yu nɔ kin kɔntinyu am.",
    cancel: "Kansul striim",
    cancelConfirm: "Kansul dis striim? I de kɔmɔt na di shɛjul.",
    openPage: "Opin di wach pej na yu brauza",
  },
  stats: {
    label: "Ri naw",
    viewers: "De wach",
    peak: "Pik",
    likes: "Layk dɛn",
    gifts: "Gift dɛn",
    giftCoins: "{{formatted}} kɔyn",
    uptime: "Ɔptaym",
  },
  chat: {
    slowMode: "Slo mod",
    unpin: "Unpin",
    unpinned: "Unpin dɔn",
  },
  confirm: {
    yes: "Yɛs",
    no: "Nɔ naw",
  },
} satisfies Strings<typeof ja>;
