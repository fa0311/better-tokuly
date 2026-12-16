import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "o tawa lon tan ilo sona sina!",
    lead: "o pali e tawa lon poka OBS o lukin e toki. o kama lon kepeken sijelo Tokuly sina tawa open.",
    start: "o kama lon kepeken ilo lukin sina",
    starting: "mi kama pona...",
    codeTitle: "o pona e nanpa ni lon ilo lukin sina",
    codeLead:
      "ilo lukin sina li open e lipu pona pi Tokuly. ona li pana e nanpa sama la, o luka e “o pona”.",
    codeLabel: "nanpa pona",
    openAgain: "o open sin e ilo lukin",
    copyLink: "o jo sama e linja",
    linkCopied: "linja li jo sama!",
    waiting: "mi awen tawa pona sina...",
    expiresIn: "pini lon min {{minutes}}",
    cancel: "o ala",
    denied: "kama lon li ala. sina open e ona la, o sin.",
    expired: "nanpa li pini tenpo. o open sin.",
    failed: "mi ken ala kama lon. o lukin e linja sina o sin.",
    notRemembered:
      "poki ki pi ilo ni li lon ala, tan ni la sina wile kama lon sin lon tenpo kama.",
    safety: "o pana ala e nanpa tawa jan ante. ilo lukin sina taso li kama lon e sina.",
  },
  server: {
    title: "ilo seme?",
    lead: "jan ale li ken pali e ilo Tokuly. o pana e nimi ma pi sina (sama tokuly.example).",
    label: "nimi ma ilo",
    submit: "o kulupu tawa ilo ni",
    checking: "mi lukin e ilo...",
    change: "o ante e ilo",
    back: "o tawa monsi",
    invalid:
      "ni li lukin ala sama nimi ma. o pana sama tokuly.example anu https://tokuly.example.",
    insecure: "ilo https taso li ken kepeken. o lukin e ni: nimi ma li open kepeken https://.",
    unreachable:
      "mi ken ala tawa ilo. o lukin e ni: nimi ma li ilo Tokuly, sina lon linja.",
    notTokuly: "ni li lukin ala sama ilo Tokuly. o lukin e nimi ma.",
    notKept: "mi ken ala awen e ilo. o open sin e ilo o sin.",
  },
  views: {
    label: "lukin",
  },
  overlays: {
    urlHidden: "(len — o luka e lukin tawa lukin e ona)",
    previewLead:
      "sina awen la, ni li pana e ilo lili sama OBS. sona ike lili li kama lon ni kin.",
    previewElsewhere:
      "URL pi ilo lili ni li lon ma ante tan ilo pi sina pana, tan ni la ona li lukin ala lon ni.",
  },
  account: {
    signOut: "o weka tan sijelo",
    signedInAs: "sina lon sama {{name}}",
  },
  streams: {
    title: "tawa lon",
    empty: "tawa lon ala lon tenpo ni. o open e wan kepeken “o pali e tawa lon”!",
    noChannelTitle: "o pali e kulupu toki nanpa wan!",
    noChannelBody: "sina tawa lon tan kulupu toki. ona li kama lon sekunti 30 lon ilo suli.",
    openWeb: "o pali e wan lon ilo suli",
    reload: "o kama sin",
    pick: "o pana e tawa lon lon poka soto",
    pickLead: "ki tawa lon ona, toki, en nanpa lon li kama lon ni.",
  },
  monitor: {
    title: "ijo pi jan lukin li kama jo",
    lead: "mi pana tan ilo sitelen sama nasin pi jan lukin. o lukin e ni: sitelen en kalama li kama, ona li weka lon tenpo seme.",
    connecting: "mi awen tawa sitelen...",
    transport: "pana",
    webrtc: "weka tenpo lili (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "jan lukin li lukin lon weka tenpo lili",
    viewersHls: "jan lukin li lukin lon HLS",
  },
  archive: {
    title: "poki awen",
    readyLead: "o lukin e ona lon ilo suli, lon poka toki pi tenpo pini.",
    watch: "o lukin e poki awen",
    none: 'tawa lon ni li jo ala e poki awen ("o awen e poki awen" li ala, anu ala li awen).',
  },
  create: {
    title: "o pali e tawa lon",
    titleLabel: "nimi",
    schedule: "o tenpo lon tenpo kama",
    when: "open lon",
    submit: "o pali e tawa lon",
    submitScheduled: "o tenpo e tawa lon",
  },
  edit: {
    audienceOnWeb: "jan lukin ni (kulupu, jan pona poka) li ante lon ilo suli.",
  },
  publish: {
    methodLead: "o tawa lon tan ilo ni, anu o kepeken OBS anu ilo ante.",
    app: "tan ilo ni",
    denied: "ken pi ilo lukin en ilo kute li pini. o lukin e nasin len pi ilo sona sina",
    unsupported: "ilo ni li ken ala tawa lon tan ilo ni. o kepeken OBS anu ilo ante",
    keepOpen:
      "o awen open e lupa ni. tawa tawa lon ante anu pini ilo li pini e pana.",
  },
  stream: {
    goLive: "o tawa lon",
    end: "o pini e tawa lon",
    endConfirm: "o pini e tawa lon anu seme? jan lukin li sona, ona li ken ala open sin.",
    cancel: "o weka e tawa lon",
    cancelConfirm: "o weka e tawa lon ni anu seme? ona li weka tan tenpo.",
    openPage: "o open e lipu lukin lon ilo lukin sina",
  },
  stats: {
    label: "tenpo ni",
    viewers: "lukin",
    peak: "sewi",
    likes: "olin",
    gifts: "pana",
    giftCoins: "mani {{formatted}}",
    uptime: "tenpo lon",
  },
  chat: {
    slowMode: "nasin lili",
    unpin: "o sewi ala",
    unpinned: "sewi ala",
  },
  confirm: {
    yes: "lon",
    no: "tenpo ni ala",
  },
} satisfies Strings<typeof ja>;
