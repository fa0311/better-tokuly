import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Yal e wano jooni gila e ordinateer maa!",
    lead: "Dogdu doggol maa sara OBS tee ƴeewto haala. Seŋo e konte Tokuly maa ngam fuɗɗaade.",
    start: "Seŋo e wanngorde maa",
    starting: "Nana hebloo…",
    codeTitle: "Jaɓ ngoo kodu e wanngorde maa",
    codeLead:
      "Wanngorde maa udditay hello jaɓgol Tokuly. So nde holliima kodu gootol, hisnu “Jaɓ”.",
    codeLabel: "Kodu tabitinal",
    openAgain: "Uddit wanngorde nden kadi",
    copyLink: "Natto jokkol",
    linkCopied: "Jokkol nattaama!",
    waiting: "Nana eɗɗii jaɓgol maa…",
    expiresIn: "Gasay e min {{minutes}}",
    cancel: "Haaytu",
    denied: "Seŋagol saliima. So aan fuɗɗino-ɗaa ɗum, eto kadi.",
    expired: "Kodu gasii. Tiiɗno fuɗɗo kadi.",
    failed: "Horiima seŋde. Ƴeewto seŋagol maa tee eto kadi.",
    notRemembered:
      "Naatirgal kelal ndee ordinateer alaa, ɗum waɗi a seŋotoo kadi caggal.",
    safety: "Hay sahaa lollu kodu. Wanngorde maa tan seŋay ma.",
  },
  server: {
    title: "Hol sarwiisa?",
    lead: "Kala waawi dogde sarwiisa Tokuly. Naatnu adires maa (wano tokuly.example).",
    label: "Adires sarwiisa",
    submit: "Seŋo e ngoo sarwiisa",
    checking: "Nana ƴeewa sarwiisa…",
    change: "Waylu sarwiisa",
    back: "Rutto",
    invalid:
      "Ɗum nanndaani adires. Naatnu ɗum wano tokuly.example wallaa https://tokuly.example.",
    insecure: "Sarwiisa https tan mbaawi huutoreede. Ƴeewto so adires fuɗɗii e https://.",
    unreachable:
      "Horiima heɓde sarwiisa. Ƴeewto so adires ko sarwiisa Tokuly tee a e internet.",
    notTokuly: "Ɗum nanndaani wonde sarwiisa Tokuly. Ƴeewto adires.",
    notKept: "Horiima danndude sarwiisa. Fuɗɗo app kadi tee eto.",
  },
  views: {
    label: "Yiye",
  },
  overlays: {
    urlHidden: "(suuɗnaama — hisnu hollu ngam yiyde nde)",
    previewLead:
      "So danndaama, ɗum hollay widget nden no OBS yiyata nde. Tampooji jeertinɗi kadi ena feeña ɗoo.",
    previewElsewhere:
      "URL widget nden yonii nokku goɗɗo wonaa sarwiisa suɓa-ɗaa, ɗum waɗi nde hollaaka ɗoo.",
  },
  account: {
    signOut: "Yaltu",
    signedInAs: "A seŋii wano {{name}}",
  },
  streams: {
    title: "Dogooji",
    empty: "Alaa doggooji jooni. Fuɗɗo gootel e “Sos doggol”!",
    noChannelTitle: "Waɗu kanal ado!",
    noChannelBody: "A yaltoto e wano jooni gila e kanal. Ɗum tefat ko sakkitii e web.",
    openWeb: "Waɗu gootel e web",
    reload: "Loow kadi",
    pick: "Suɓo doggol to bannge nano",
    pickLead: "Kelal doggol mum, haala e limooje jooni ena feeña ɗoo.",
  },
  monitor: {
    title: "Ko janngoowo heɓata",
    lead: "Dogdee gila e sarwiisa jaayndeeji no janngoowo dogdata. Ƴeewto so natal e sawtu ari, e ɗum leeltii haa he.",
    connecting: "Nana eɗɗii natal…",
    transport: "Doggol",
    webrtc: "Leeltagol famɗungol (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Janngoowo ena ndogda e leeltagol famɗungol",
    viewersHls: "Janngoowo ena ndogda e HLS",
  },
  archive: {
    title: "Danndorde",
    readyLead: "Yiy nde e web, e haala nde wonndi e mum.",
    watch: "Yiy danndorde nden",
    none: 'Ndee doggol alaa danndorde ("Danndu danndorde" ùditaa, wallaa hay huunde winndaaka).',
  },
  create: {
    title: "Sos doggol",
    titleLabel: "Tiitoonde",
    schedule: "Teel e caggal",
    when: "Fuɗɗotoo e",
    submit: "Sos doggol",
    submitScheduled: "Teel doggol",
  },
  edit: {
    audienceOnWeb: "Ndee yimɓe (seerndi, hiiɓɓe ɓadiiɗo) wayletee e web.",
  },
  publish: {
    methodLead: "Yal e wano jooni tawa e ndee app, wallaa huutore OBS wallaa enkoodee goɗɗo.",
    app: "Gila e ndee app",
    denied: "Jaɓgol kamera e mayru ùditaama. Ƴeewto teelte suuɗde ordinateer maa",
    unsupported: "Ndee sistem waawaa saakde gila e app. Huutore OBS wallaa enkoodee goɗɗo",
    keepOpen:
      "Heddor ndee windo udditnde. Waylude to doggol goɗngol wallaa uddita app dartinay neldugol.",
  },
  stream: {
    goLive: "Yal e wano jooni",
    end: "Dartin doggol",
    endConfirm: "Dartin doggol ngol? Janngoowo ena anndinee, tee ngol waawaa fuɗɗaade kadi.",
    cancel: "Haaytu doggol",
    cancelConfirm: "Haaytu ndee doggol? Nde yaltay e teelte.",
    openPage: "Uddit hello doggol e wanngorde maa",
  },
  stats: {
    label: "Jooni",
    viewers: "Nana ndoga",
    peak: "Ɓurɗo",
    likes: "Yiɗde",
    gifts: "Hibat",
    giftCoins: "{{formatted}} ceede",
    uptime: "Waqtu doggol",
  },
  chat: {
    slowMode: "Mbaydi leelnde",
    unpin: "Ittu seŋol",
    unpinned: "Seŋol ittaama",
  },
  confirm: {
    yes: "Eey",
    no: "Wonaa jooni",
  },
} satisfies Strings<typeof ja>;
