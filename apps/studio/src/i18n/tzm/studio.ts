import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Sɛedda s usrid seg uselkim-inek!",
    lead: "Sɛedda asusar-inek ɣer tama n OBS tessɛeddat ɣef adiwenni. Kcem s umiḍan-inek n Tokuly akken ad tebduḍ.",
    start: "Kcem s uminig-inek",
    starting: "Nettwija…",
    codeTitle: "Sentem tangalt-a deg uminig-inek",
    codeLead:
      "Aminig-inek yeldi asebter n usentem n Tokuly. Ma yesskan-d tangalt-nni, sit ɣef “Sentem”.",
    codeLabel: "Tangalt n usentem",
    openAgain: "Ldi aminig-inek ɛawed",
    copyLink: "Nɣel aseɣwen",
    linkCopied: "Aseɣwen yettwanɣel!",
    waiting: "Nettra asentem-inek…",
    expiresIn: "Ad yekkes di {{minutes}} n tesdidin",
    cancel: "Semseẓ",
    denied: "Asentem yettwagdel. Ma tɛeddaḍ s ufus-inek, ɛreḍ ɛawed.",
    expired: "Tangalt tekkes. Ma ulac aɣilif, bdu ɛawed.",
    failed: "Ur yezmir ara ad yekcem. Wali tazelɣa-inek u ɛreḍ ɛawed.",
    notRemembered:
      "Tasfift n yisegzayen n uselkim-a ulac-itt, ihi ad tekkceḍ ɛawed tikkelt-ik.",
    safety: "Ur tessufuɣ ara tangalt ɣer ḥedd. Ala iminig-inek kan i k-yessentimen.",
  },
  server: {
    title: "Aniwa n uɣbalu?",
    lead: "Krayan yezmer ad yebdu aɣbalu n Tokuly. Sekcem tansa n uɣbalu-inek (amedya tokuly.example).",
    label: "Tansa n uɣbalu",
    submit: "Qqen ɣer uɣbalu-a",
    checking: "Nettkel aɣbalu…",
    change: "Beddel aɣbalu",
    back: "Ɛawed ɣer deffir",
    invalid:
      "Aya ur yettban ara d tansa. Sekcem-t am tokuly.example neɣ https://tokuly.example.",
    insecure: "Ala iɣbula https i yezmiren ad ttwaqednen. Wali tansa tebda s https://.",
    unreachable:
      "Ur yewwiḍ ara ɣer uɣbalu. Wali tansa d tansa n uɣbalu n Tokuly, tɛeddaḍ ula d asrid.",
    notTokuly: "Aya ur yettban ara d aɣbalu n Tokuly. Wali tansa.",
    notKept: "Ur yezmir ara ad yeǧǧ aɣbalu. Bdu asnas ɛawed.",
  },
  views: {
    label: "Tiskanin",
  },
  overlays: {
    urlHidden: "(yeffren — sit ɣef ssken akken ad t-twaliḍ)",
    previewLead:
      "Mi yettwaǧǧa, aya yesskan adis am akken OBS ad t-yessken. Ismallen n useɛreḍ ad d-banen dagi ula d nitni.",
    previewElsewhere:
      "Tansa n udis-a tettawi ɣer wanda-n-nniḍen mačči ɣer uɣbalu i textareḍ, ihi ur tettwaskan ara dagi.",
  },
  account: {
    signOut: "Sufɣ",
    signedInAs: "Tsekcem s {{name}}",
  },
  streams: {
    title: "Isusar",
    empty: "Ulac isusar tura. Bdu yiwen s “Rnu asusar”!",
    noChannelTitle: "Rnu taɣult tamenzut!",
    noChannelBody: "Tessɛedday s usrid seg taɣult. Ayen yebḍan 30 n tesinin ɣef web.",
    openWeb: "Rnu yiwet ɣef web",
    reload: "Sali ɛawed",
    pick: "Fren asusar seg tama tazelmaḍt",
    pickLead: "Taftart n ususar, adiwenni d yiḍrisen n usrid ad d-banen dagi.",
  },
  monitor: {
    title: "Ayen i ttwallin imeẓriyen",
    lead: "Yettwarar seg uɣbalu n midya am akken imeẓriyen ttwalin-t. Wali tawlaft d imesli ad d-awḍen, d wamek ẓiden ɣer deffir.",
    connecting: "Nettra tawlaft…",
    transport: "Tirar",
    webrtc: "Tardast d ameẓẓu (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Imeẓriyen ttwalin s tardast d ameẓẓu",
    viewersHls: "Imeẓriyen ttwalin s HLS",
  },
  archive: {
    title: "Takatut",
    readyLead: "Wali-t ɣef web, s udiwenni yettwararen ɣer tama-s.",
    watch: "Wali takatut",
    none: 'Asusar-a ur ɣur-s takatut ("Sqed takatut" yella yis, neɣ ulac ayen yettwasekles).',
  },
  create: {
    title: "Rnu asusar",
    titleLabel: "Azwel",
    schedule: "Sewjed i zik",
    when: "Ad yebdu ɣef",
    submit: "Rnu asusar",
    submitScheduled: "Sewjed asusar",
  },
  edit: {
    audienceOnWeb: "Amatar-a (tawinest, imeddukkal n ɣer-s) yettwabeddel ɣef web.",
  },
  publish: {
    methodLead: "Sɛedda s usrid seg usnas-a, neɣ seqdec OBS neɣ aɣbalu-nniḍen n usuffeɣ.",
    app: "Seg usnas-a",
    denied: "Akkal n tkamirat d imesli yensa. Wali iɣewwaren n tbaḍnit n uselkim-inek",
    unsupported: "Anagraw-a ur yezmir ara ad yessufeɣ seg usnas. Seqdec OBS neɣ aɣbalu-nniḍen n usuffeɣ",
    keepOpen:
      "Semmden tafast-a. Ma teddiḍ ɣer ususar-nniḍen neɣ tesskeṛ asnas, asuffeɣ ad yeḥbes.",
  },
  stream: {
    goLive: "Sɛedda s usrid",
    end: "Fezz asusar",
    endConfirm: "Fezz asusar? Imeẓriyen ad ttwaxebren, ur yezmir ara ad yekkemmel.",
    cancel: "Sefsex asusar",
    cancelConfirm: "Sefsex asusar-a? Ad yeffeɣ seg weɣmis.",
    openPage: "Ldi asebter n tmuɣli deg uminig-inek",
  },
  stats: {
    label: "Tura",
    viewers: "Ittwalla",
    peak: "Aṭas",
    likes: "Iḥemmel",
    gifts: "Tifka",
    giftCoins: "{{formatted}} n tiɣin",
    uptime: "Akud n usuffeɣ",
  },
  chat: {
    slowMode: "Askar ẓayen",
    unpin: "Serreḥ",
    unpinned: "Yettwaseṛeḥ",
  },
  confirm: {
    yes: "Ih",
    no: "Mačči tura",
  },
} satisfies Strings<typeof ja>;
