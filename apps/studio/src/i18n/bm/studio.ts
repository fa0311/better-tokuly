import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Kɛnɛkan kɛ ka bɔ i ka masin na!",
    lead: "I ka kɛnɛkan kɛ OBS kɛrɛfɛ, ka baro fana kɔlɔsi. Don i ka Tokuly kɔnti la walasa ka daminɛ.",
    start: "Don ni i ka browser ye",
    starting: "Bɛ labɛn…",
    codeTitle: "Sɔn nin kodu ma i ka browser kɔnɔ",
    codeLead:
      "I ka browser bɛ Tokuly ka sɔnni ɲɛ dayɛlɛ. Ni a ye kodu kelen yira, digi “Sɔn”.",
    codeLabel: "Sɛgɛsɛgɛli kodu",
    openAgain: "Browser dayɛlɛ tuguni",
    copyLink: "Jokorola kopiye",
    linkCopied: "Jokorola kopiyera!",
    waiting: "I ka sɔnni bɛ makɔnɔ…",
    expiresIn: "{{minutes}} min kɔnɔ a bɛ banna",
    cancel: "Dabila",
    denied: "Donni balila. Ni i yɛrɛ ye a daminɛ, a lajɛ tuguni.",
    expired: "Kodu waati bɛɛna. A daminɛ tuguni.",
    failed: "Ma se ka don. I ka réseau lajɛ ka a lajɛ tuguni.",
    notRemembered:
      "Nin masin ka kodu marayɔrɔ tɛ sɔrɔ, o de kosɔn i ka kan ka don tuguni siɲɛ nata.",
    safety: "Kodu kana ɲɛnamaya abada. I ka browser dɔrɔn le b'i donni kɛ.",
  },
  server: {
    title: "Sɛrve jumɛn?",
    lead: "Mɔgɔ o mɔgɔ bɛ se ka Tokuly sɛrve da. I ka sɛrve adrɛsi don (misali tokuly.example).",
    label: "Sɛrve adrɛsi",
    submit: "Sɛrve in ma jɛn",
    checking: "Sɛrve bɛ sɛgɛsɛgɛ…",
    change: "Sɛrve yɛlɛma",
    back: "Kɔ",
    invalid:
      "Nin tɛ adrɛsi cogoɲi ye. A sɛbɛn i n'a fɔ tokuly.example wala https://tokuly.example.",
    insecure:
      "Sɛrve minnu bɛ https dɔrɔn, o dɔrɔn bɛ se ka baara kɛ. A lajɛ ko adrɛsi bɛ daminɛ ni https:// ye.",
    unreachable:
      "Sɛrve ma se ka sɔrɔ. A lajɛ ko adrɛsi ye Tokuly sɛrve ta ye ani ko i bɛ jɔlen.",
    notTokuly: "Nin tɛ i n'a fɔ Tokuly sɛrve. Adrɛsi lajɛ.",
    notKept: "Sɛrve ma se ka mara. Aplikasiyɔn daminɛ tuguni ka a lajɛ tuguni.",
  },
  views: {
    label: "Yiraliw",
  },
  overlays: {
    urlHidden: "(dogolen — digi “Yira” walasa k'a ye)",
    previewLead:
      "Ni a marala, nin bɛ fɛn in yira cogo min na OBS b'a yira. Sɛgɛsɛgɛli kunnafoniyiraw fana bɛ yan.",
    previewElsewhere:
      "Nin fɛn in ka URL bɛ taa yɔrɔ wɛrɛ la ka tɛmɛ sɛrve i ye sugandi kan, o kosɔn a tɛ yira yan.",
  },
  account: {
    signOut: "Bɔ kɔnti la",
    signedInAs: "I donnen don i n'a fɔ {{name}}",
  },
  streams: {
    title: "Kɛnɛkanw",
    empty: "Kɛnɛkan si tɛ fɔlɔ. Kelen daminɛ ni “Kɛnɛkan da” ye!",
    noChannelTitle: "Kanali da fɔlɔ!",
    noChannelBody: "I bɛ kɛnɛkan kɛ kanali dɔ fɛ. A da bɛ sekondi 30 ta wɛb kan.",
    openWeb: "Kanali da wɛb kan",
    reload: "A lase tuguni",
    pick: "Kɛnɛkan sugandi naboloma fɛ",
    pickLead: "A ka kɛnɛkan kodu, baro ni kɛnɛkan hakɛw bɛ yira yan.",
  },
  monitor: {
    title: "Min bɛ taa lajɛbagaw ma",
    lead: "A bɛ tulon ka bɔ media sɛrve na lajɛbagaw ka tulon cogo la. A lajɛ ko ja ni kumaden bɛ se, ani u ka kɔfɛ hakɛ.",
    connecting: "Ja bɛ makɔnɔ…",
    transport: "Lase cogo",
    webrtc: "Tɛmɛtɛmɛ fitinin (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Lajɛbagaw bɛ lajɛ tɛmɛtɛmɛ fitinin na",
    viewersHls: "Lajɛbagaw bɛ lajɛ HLS fɛ",
  },
  archive: {
    title: "Marayɔrɔ",
    readyLead: "A lajɛ wɛb kan, baro lasegin fana bɛ a kɛrɛfɛ.",
    watch: "Marayɔrɔ lajɛ",
    none: 'Nin kɛnɛkan in tɛ marayɔrɔ sɔrɔ ("Marayɔrɔ mara" tun dabilen don, wala foyi ma sɛbɛn).',
  },
  create: {
    title: "Kɛnɛkan da",
    titleLabel: "Tɔgɔ",
    schedule: "Don ni waati ladon kɔfɛ",
    when: "Daminɛ waati",
    submit: "Kɛnɛkan da",
    submitScheduled: "Kɛnɛkan ladon",
  },
  edit: {
    audienceOnWeb: "Nin lajɛbagaw (kulu, teri sɔgɔlenw) bɛ yɛlɛma wɛb kan.",
  },
  publish: {
    methodLead:
      "Kɛnɛkan kɛ ka bɔ nin aplikasiyɔn in na, wala baara ni OBS ye wala encoder wɛrɛ ye.",
    app: "Ka bɔ nin aplikasiyɔn in na",
    denied: "Kamera ni mikrofoŋ sɔnni dabilen don. I ka masin ka sutura ladililiw lajɛ",
    unsupported:
      "Nin sistem in tɛ se ka kɛnɛkan kɛ ka bɔ aplikasiyɔn kɔnɔ. OBS wala encoder wɛrɛ baara kɛ",
    keepOpen:
      "Jɛnɛ in to a dayɛlen. Ni i ye taa kɛnɛkan wɛrɛ kan wala ka aplikasiyɔn datugu, laseli bɛ dabila.",
  },
  stream: {
    goLive: "Kɛnɛkan kɛ",
    end: "Kɛnɛkan bannata",
    endConfirm:
      "Kɛnɛkan in banna wa? Lajɛbagaw bɛ kunnafoni sɔrɔ ko a banna, ani a tɛ se ka daminɛ tuguni.",
    cancel: "Kɛnɛkan dabila",
    cancelConfirm: "Kɛnɛkan in dabila wa? A bɛ bɔ waati ladonni cɛ.",
    openPage: "Lajɛ jɛnɛ dayɛlɛ i ka browser kɔnɔ",
  },
  stats: {
    label: "Sisan",
    viewers: "Bɛ lajɛ",
    peak: "Lajɛbagaw hakɛ sɛgɛn",
    likes: "Sɔnw",
    gifts: "Kado",
    giftCoins: "{{formatted}} wari fitininw",
    uptime: "Kɛnɛ kan fo",
  },
  chat: {
    slowMode: "Tɛgɛn cogo",
    unpin: "Sirili bɔ",
    unpinned: "Sirili bɔra",
  },
  confirm: {
    yes: "Awi",
    no: "Sisan tɛ",
  },
} satisfies Strings<typeof ja>;
