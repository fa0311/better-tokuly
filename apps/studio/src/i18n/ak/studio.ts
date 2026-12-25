import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Fi wo komputa so kɔ live!",
    lead: "Ma wo stream no nkɔ OBS nkyɛn na hwɛ chat no so. Kɔ mu fa wo Tokuly akawnt na ɛhyɛ ase.",
    start: "Kɔ mu fa wo browser",
    starting: "Ɛrehyɛ krado…",
    codeTitle: "Gye saa koodu yi atom wɔ wo browser mu",
    codeLead:
      "Wo browser bue Tokuly agyeatom krataafa. Sɛ ɛkyerɛ koodu koro no a, chia “Approve”.",
    codeLabel: "Nhyɛso koodu",
    openAgain: "San bue browser no",
    copyLink: "Fa link no kɔ",
    linkCopied: "Wɔafaa link no!",
    waiting: "Ɛretwɛn w'agyeatom…",
    expiresIn: "Ne bere bɛtwa wɔ {{minutes}} min mu",
    cancel: "Gyae",
    denied: "Wɔapo akɔmu no. Sɛ woankasa na wohyɛɛ ase a, san sɔ hwɛ.",
    expired: "Koodu no bere atwam. Mesrɛ, san hyɛ ase bio.",
    failed: "Antumi ankɔ mu. Hwɛ wo nkitahodi na san sɔ hwɛ.",
    notRemembered:
      "Komputa yi keychain nni hɔ, enti ɛsɛ sɛ wokɔ mu bio bere a edi hɔ.",
    safety: "Nnka koodu no nkyerɛ obiara da. Woankasa browser nko na ɛde wo kɔ mu.",
  },
  server: {
    title: "Server bɛn?",
    lead: "Obiara betumi ahwɛ Tokuly server. Kyerɛw wo de adiresi no mu (sɛ nhwɛso. tokuly.example).",
    label: "Server adiresi",
    submit: "Ka wo ho kɔ saa server yi",
    checking: "Ɛrehwɛ server no…",
    change: "Sesa server",
    back: "San",
    invalid:
      "Eyi nte sɛ adiresi. Kyerɛw no sɛ tokuly.example anaa https://tokuly.example.",
    insecure: "Https server nkutoo na wotumi de di dwuma. Hwɛ sɛ adiresi no hyɛ ase wɔ https://.",
    unreachable:
      "Antumi adu server no ho. Hwɛ sɛ adiresi no yɛ Tokuly server de na wɔ intanɛt so.",
    notTokuly: "Eyi nte sɛ Tokuly server. Hwɛ adiresi no.",
    notKept: "Antumi ankora server no. San hyɛ app no ase na sɔ hwɛ bio.",
  },
  views: {
    label: "Nhwɛso ahorow",
  },
  overlays: {
    urlHidden: "(wɔahinta — chia “Kyerɛ” na wobehu)",
    previewLead:
      "Sɛ wokora a, eyi kyerɛ widget no sɛnea OBS kyerɛ no pɛpɛɛpɛ. Test amanneɛbɔ nso ba ha.",
    previewElsewhere:
      "Saa widget yi URL kyerɛ baabi foforo sen server a wopaw no, enti wonkyerɛ ha.",
  },
  account: {
    signOut: "Fi mu",
    signedInAs: "Wokɔ mu sɛ {{name}}",
  },
  streams: {
    title: "Stream ahorow",
    empty: "Stream biara nni hɔ da. Bue bi fa “Create stream”!",
    noChannelTitle: "Bɔ channel kan!",
    noChannelBody: "Wofi channel mu kɔ live. Egyie seken 30 wɔ web so.",
    openWeb: "Bɔ bi wɔ web so",
    reload: "San de ba",
    pick: "Paw stream bi wɔ benkum so",
    pickLead: "Ne stream key, chat ne live akontahyɛn da ha.",
  },
  monitor: {
    title: "Nea viewers gye",
    lead: "Wɔde di dwuma fi media server no sɛnea viewers yɛ no. Hwɛ sɛ mfonini ne nneɛn ba, ne sɛnkyerɛnne a wɔde akyi.",
    connecting: "Ɛretwɛn mfonini no…",
    transport: "Lae bio",
    webrtc: "Nkɛntɛn ketewa (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Viewers hwɛ wɔ nkɛntɛn ketewa mu",
    viewersHls: "Viewers hwɛ wɔ HLS so",
  },
  archive: {
    title: "Archive",
    readyLead: "Hwɛ no wɔ web so, na chat no nso wɔ nkyɛn.",
    watch: "Hwɛ archive no",
    none: 'Saa stream yi nni archive ("Kora archive no" wɔato mu, anaa wɔankyerɛ biribiara).',
  },
  create: {
    title: "Bɔ stream",
    titleLabel: "Asɛmti",
    schedule: "Hyɛ bere ma akyiri",
    when: "Ɛhyɛ ase wɔ",
    submit: "Bɔ stream",
    submitScheduled: "Hyɛ stream bere",
  },
  edit: {
    audienceOnWeb: "Saa audience yi (kuw bi, nnamfo a wɔbɛn) wɔsesa wɔ web so.",
  },
  publish: {
    methodLead: "Fi app yi mu kɔ live tẽẽ, anaa fa OBS anaa encoder foforo.",
    app: "Fi app yi mu",
    denied: "Wɔato kamera ne maikrofɔn ano. Hwɛ wo komputa kokoam nhyehyɛe",
    unsupported: "Saa system yi ntumi mfi app mu mbɔ. Fa OBS anaa encoder foforo",
    keepOpen:
      "Ma saa window yi nyɛ hɔ. Sɛ wosesa kɔ stream foforo anaasɛ woto app no mu a, wogyae sɛma.",
  },
  stream: {
    goLive: "Kɔ live",
    end: "Wie stream no",
    endConfirm: "Wie stream no? Wɔbɛka akyerɛ viewers, na wontumi nsan ayɛ bio.",
    cancel: "Gyae stream no",
    cancelConfirm: "Gyae saa stream yi? Efi nhyehyɛe no mu.",
    openPage: "Bue hwɛ krataafa no wɔ wo browser mu",
  },
  stats: {
    label: "Seesei ara",
    viewers: "Ɛrehwɛ",
    peak: "Nea ɛsen biara",
    likes: "Anigye",
    gifts: "Akyɛde",
    giftCoins: "{{formatted}} sika nkumaa",
    uptime: "Bere a ɛrema",
  },
  chat: {
    slowMode: "Slow mode",
    unpin: "Yi pem",
    unpinned: "Wɔayi pem",
  },
  confirm: {
    yes: "Aane",
    no: "Seesei nn",
  },
} satisfies Strings<typeof ja>;
