import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Mag-live halin sa imo desktop!",
    lead: "Padalhana ang imo stream upod ang OBS kag bantayi ang chat. Mag-sign in gamit ang imo Tokuly account para magsugod.",
    start: "Mag-sign in gamit ang imo browser",
    starting: "Nagapreparar…",
    codeTitle: "Aprubahi ini nga code sa imo browser",
    codeLead:
      "Buksan sang imo browser ang panid para sa aprubasyon sang Tokuly. Kon pareho ang code nga imo makita, pinduta ang “Aprubahi”.",
    codeLabel: "Code para sa kumpirmasyon",
    openAgain: "Buksan liwat ang browser",
    copyLink: "Kopyaha ang link",
    linkCopied: "Nakopya ang link!",
    waiting: "Nagahulat sang imo aprubasyon…",
    expiresIn: "Ma-expire sa {{minutes}} ka min",
    cancel: "Kanselaha",
    denied: "Ginbalibaran ang pag-sign in. Kon ikaw mismo ang nagsugod sini, tilawi liwat.",
    expired: "Nag-expire na ang code. Palihug magsugod liwat.",
    failed: "Indi makapag-sign in. Susiha ang imo koneksyon kag tilawi liwat.",
    notRemembered:
      "Indi available ang keychain sini nga computer, kaya kinahanglan ka mag-sign in liwat sa sunod nga beses.",
    safety: "Indi gid ipaambit ang code. Ang imo lang ka browser ang nagapa-sign in sa imo.",
  },
  server: {
    title: "Diin nga server?",
    lead: "Bisan sin-o pwede magpadalhan sang Tokuly server. Isulod ang address sang imo server (halimbawa tokuly.example).",
    label: "Address sang server",
    submit: "Kumonekta sa sini nga server",
    checking: "Ginasusiha ang server…",
    change: "Usba ang server",
    back: "Balik",
    invalid:
      "Indi daw address ini. Isulod ini nga tokuly.example ukon https://tokuly.example.",
    insecure: "Mga https server lang ang magagamit. Susiha nga ang address nagsugod sa https://.",
    unreachable:
      "Indi maabot ang server. Susiha nga ang address para sa Tokuly server kag online ka.",
    notTokuly: "Daw indi ini Tokuly server. Susiha ang address.",
    notKept: "Indi masave ang server. I-restart ang app kag tilawi liwat.",
  },
  views: {
    label: "Mga view",
  },
  overlays: {
    urlHidden: "(ginatago — pinduta ang ipakita para makita)",
    previewLead:
      "Kon masave na, ipakita sini ang widget eksakto kon paano ini makita sa OBS. Makita diri ang mga test alert.",
    previewElsewhere:
      "Ang URL sini nga widget nagatudlo sa iban nga lugar kaysa sa server nga imo pinili, kaya indi ini ipakita diri.",
  },
  account: {
    signOut: "Mag-sign out",
    signedInAs: "Naka-sign in bilang {{name}}",
  },
  streams: {
    title: "Mga stream",
    empty: "Wala pa sang mga stream. Magsugod sa “Himua ang stream”!",
    noChannelTitle: "Himua anay ang channel!",
    noChannelBody: "Naga-live ka halin sa channel. 30 segundo lang ini sa web.",
    openWeb: "Himua sa web",
    reload: "Ikarga liwat",
    pick: "Pilia ang stream sa wala",
    pickLead: "Makita diri ang stream key, chat kag mga numero sang live.",
  },
  monitor: {
    title: "Ano ang naabot sang mga nanonood",
    lead: "Ginaplay halin sa media server sa pareho nga paagi sang mga nanonood. Susiha kon nagaabot ang hulag kag tunog, kag kon ano kadako ang lag.",
    connecting: "Nagahulat sang hulag…",
    transport: "Pag-playback",
    webrtc: "Mababa nga latency (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Mga nanonood nagatan-aw nga mababa ang latency",
    viewersHls: "Mga nanonood nagatan-aw paagi sa HLS",
  },
  archive: {
    title: "Archive",
    readyLead: "Tan-awa sa web, upod ang replay sang chat sa tupad sini.",
    watch: "Tan-awa ang archive",
    none: 'Wala sing archive ini nga stream ("Tipigi ang archive" patay, ukon wala sing narekord).',
  },
  create: {
    title: "Himua ang stream",
    titleLabel: "Titulo",
    schedule: "I-iskedyul para sa uliwan",
    when: "Magsugod sa",
    submit: "Himua ang stream",
    submitScheduled: "I-iskedyul ang stream",
  },
  edit: {
    audienceOnWeb: "Ini nga audience (sirkulo, mga malapit nga abyan) ginabag-o sa web.",
  },
  publish: {
    methodLead: "Mag-live diretso halin sa sini nga app, ukon gamita ang OBS ukon iban pa nga encoder.",
    app: "Halin sa sini nga app",
    denied: "Patay ang access sa camera kag microphone. Susiha ang privacy settings sang imo computer",
    unsupported: "Indi makabroadcast ang system halin sa app. Gamita ang OBS ukon iban pa nga encoder",
    keepOpen:
      "Pabilina nga bukas ini nga window. Kon magbalhin sa iban nga stream ukon isirado ang app, magapundo ang pagpadala.",
  },
  stream: {
    goLive: "Mag-live",
    end: "Tapuson ang stream",
    endConfirm: "Tapuson ang stream? Pahibaluan ang mga nanonood, kag indi na ini mapadayon liwat.",
    cancel: "Kanselaha ang stream",
    cancelConfirm: "Kanselaha ini nga stream? Mawala ini sa iskedyul.",
    openPage: "Buksan ang panid para sa pagtan-aw sa imo browser",
  },
  stats: {
    label: "Subong",
    viewers: "Nanonood",
    peak: "Kinatas-an",
    likes: "Mga pagusto",
    gifts: "Mga regalo",
    giftCoins: "{{formatted}} ka sensilyo",
    uptime: "Oras sang pag-live",
  },
  chat: {
    slowMode: "Mabagal nga mode",
    unpin: "I-unpin",
    unpinned: "Gin-unpin",
  },
  confirm: {
    yes: "Hoo",
    no: "Indi subong",
  },
} satisfies Strings<typeof ja>;
