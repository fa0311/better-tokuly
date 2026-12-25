import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** Le skrin be le skami studio. Le poi kansa lo web studio cu vi `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Jivbu ze ledo skami!",
    lead: "Ganzu ledo jivbu jbini OBS je viska le tcata. Sinxa lo ledo Tokuly kontua lo nu steti.",
    start: "Sinxa lo ledo broura",
    starting: "Bredi…",
    codeTitle: "Darsi ti kod vi ledo broura",
    codeLead:
      "Ledo broura cu kalri le darsi papri be Tokuly. Iceu ti viska le simsa kod, catke “Darsi”.",
    codeLabel: "Birti kod",
    openAgain: "Kalri le broura fa",
    copyLink: "Fukpi ctai",
    linkCopied: "Ctai fukpi!",
    waiting: "Denpa ledo darsi…",
    expiresIn: "Muktca vi {{minutes}} minci",
    cancel: "Sisti",
    denied: "Le sinxa cu te na darsi. Iceu do steti ti, troci fa.",
    expired: "Le kod muktca temci. E'o steti fa.",
    failed: "Na ka sinxa. Ckaji ledo net je troci fa.",
    notRemembered:
      "Le kicmu be ti skami no zvati, ioseu do nitcuo lo nu sinxa fa le balvi temci.",
    safety: "No ze spagau le kod. Po ledo broura cu sinxa do.",
  },
  server: {
    title: "Ma serva?",
    lead: "Rocu ka ganzu pa Tokuly serva. Setca le adresi be ledo (sa. tokuly.example).",
    label: "Adresi be serva",
    submit: "Jorne ti serva",
    checking: "Ckaji le serva…",
    change: "Cenba serva",
    back: "Krixa",
    invalid:
      "Ti na simsa lo adresi. Setca ti sa tokuly.example a https://tokuly.example.",
    insecure: "Po https serva ka pilno. Ckaji ledu'u le adresi cu steti lo https://.",
    unreachable:
      "Na ka jorne le serva. Ckaji ledu'u le adresi cu Tokuly serva je ledu'u do vi net.",
    notTokuly: "Ti na simsa lo Tokuly serva. Ckaji le adresi.",
    notKept: "Na ka satci le serva. Krixa kalri le programa je troci fa.",
  },
  views: {
    label: "Viska",
  },
  overlays: {
    urlHidden: "(mipri — catke viska lo nu viska ti)",
    previewLead:
      "Ba le nu satci, ti viska le tutci satci simsa le nu OBS ba viska ti. Troci djuno cu viska vi ti ji.",
    previewElsewhere:
      "Le URL be ti tutci cu kruca pa drata stuzi poi na le serva poi do cuxna, ioseu na te viska vi ti.",
  },
  account: {
    signOut: "Cliva",
    signedInAs: "Sinxa lo {{name}}",
  },
  streams: {
    title: "Jivbu",
    empty: "No jivbu ca. Steti pa lo “Facki jivbu”!",
    noChannelTitle: "Facki pa canli pamoa!",
    noChannelBody: "Do jivbu ze pa canli. Ti cu laldo 30 snidu vi le web.",
    openWeb: "Facki pa vi le web",
    reload: "Lodji fa",
    pick: "Cuxna pa jivbu vi zunle",
    pickLead: "Le ri jivbu kod, tcata je ca nermoi cu viska vi ti.",
  },
  monitor: {
    title: "Ma viska prenu cu te cpacu",
    lead: "Plei ze le media serva le nu viska prenu cu plei ti. Ckaji ledu'u pixra je sance cu bragai, je makau lerci ri.",
    connecting: "Denpa le pixra…",
    transport: "Plei",
    webrtc: "Cmalo lerci (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Viska prenu cu viska vi cmalo lerci",
    viewersHls: "Viska prenu cu viska vi HLS",
  },
  archive: {
    title: "Arxiva",
    readyLead: "Viska ti vi le web, lo tcata krixa plei jbini ti.",
    watch: "Viska le arxiva",
    none: 'Ti jivbu no dzabi arxiva ("Satci pa arxiva" cu na akti, a no da te rejgau).',
  },
  create: {
    title: "Facki jivbu",
    titleLabel: "Titla",
    schedule: "Platu mu balvi",
    when: "Steti vi",
    submit: "Facki jivbu",
    submitScheduled: "Platu jivbu",
  },
  edit: {
    audienceOnWeb: "Ti gudbiu (pa sferi, cnipan pendo) cu cenba vi le web.",
  },
  publish: {
    methodLead: "Jivbu diredi ze ti programa, a pilno OBS a pa drata darti programa.",
    app: "Ze ti programa",
    denied: "Darsi be kamra je mikrofoni cu na akti. Ckaji le setci be sefsiu be ledo skami",
    unsupported: "Ti sistemo na ka jivbu ze le programa. Pilno OBS a pa drata darti programa",
    keepOpen:
      "Satci ti canko kalri. Cenba fi pa drata jivbu a gantou le programa cu sisti darti.",
  },
  stream: {
    goLive: "Steti jivbu",
    end: "Muktca jivbu",
    endConfirm: "Muktca le jivbu? Viska prenu cu te djuno, je na ka steti fa.",
    cancel: "Sisti jivbu",
    cancelConfirm: "Sisti ti jivbu? Ti cu cliva le platu.",
    openPage: "Kalri le viska papri vi ledo broura",
  },
  stats: {
    label: "Ca",
    viewers: "Viska",
    peak: "Galtu",
    likes: "Nelci",
    gifts: "Dunda",
    giftCoins: "{{formatted}} monci",
    uptime: "Ganzu temci",
  },
  chat: {
    slowMode: "Masno moda",
    unpin: "Na dipri",
    unpinned: "Na dipri",
  },
  confirm: {
    yes: "Go'i",
    no: "Na ca",
  },
} satisfies Strings<typeof ja>;
