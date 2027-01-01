import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "ካብ ዴስክቶፕካ ቀጥታ ፈነወ ጀምር!",
    lead: "ፈነወካ ብ OBS ጎን ገጥ እናሂድ እና ነቲ ዕላል ተዓዘብ። ኣብ ኣካውንት Tokulyካ ብምግባብ ጀምር።",
    start: "ብብራውዘርካ እቶ",
    starting: "ይዳለው ኣሎ…",
    codeTitle: "ነዚ ኮድ ኣብ ብራውዘርካ ኣጽድቕ",
    codeLead:
      "ብራውዘርካ ናብ ገጽ ምጽዳቕ Tokuly ይከፍት። እቲ ዝርእዮ ኮድ ተመሳሳሊ እንተኾነ፣ “ኣጽድቕ” ዝብል ቁልፍ ተጣበጥ።",
    codeLabel: "ኮድ ምርግጋጽ",
    openAgain: "ብራውዘር እንደገና ክፈት",
    copyLink: "ሊንክ ቅዳሕ",
    linkCopied: "ሊንክ ተቐዲሑ!",
    waiting: "ነቲ ምጽዳቕካ ይጽበይ ኣሎ…",
    expiresIn: "ኣብ {{minutes}} ደቒቕ ይአልፍ",
    cancel: "ሰርዝ",
    denied: "እቲ ግባብ ተነጸገ። ንስኻ እንተ ጀመርካዮ፣ እንደገና ፈትን።",
    expired: "እቲ ኮድ ጊዜኡ ኣለፈ። እባክን እንደገና ጀምር።",
    failed: "ኣብ ግባብ ኣይሓለፍካን። ምትእስሳርካ ፈትሽ እንደገና ፈትን።",
    notRemembered:
      "ናይ እዚ ኮምፒዩተር ናይ ቁልፍታት ማከዘን ኣይርከብን እስኪ፣ ኣብ ዝቕጽል ጊዜ እንደገና ክትገብ ክህልወካ እዩ።",
    safety: "ነቲ ኮድ ኣይትካፈሎ። ምስታኻ ዝኾነ ብራውዘር ጥራይ እዩ ዘግብረካ።",
  },
  server: {
    title: "ኣየናይ ሰርቨር?",
    lead: "ኩሉ ሰብ ናይ Tokuly ሰርቨር ክይዝ ይኽእል። ናይካ ኣድራሽ ኣእትይ (ከም tokuly.example)።",
    label: "ኣድራሽ ናይ ሰርቨር",
    submit: "ናብዚ ሰርቨር ተገናኝ",
    checking: "ሰርቨር ይፍተሽ ኣሎ…",
    change: "ሰርቨር ቀይር",
    back: "ተመለስ",
    invalid:
      "እዚ ከም ኣድራሽ ኣይመስልን። ከም tokuly.example ወይ https://tokuly.example ኣእትይ።",
    insecure: "ናይ https ሰርቨር ጥራይ ክጥቀስ ይከኣል። እቲ ኣድራሽ ብ https:// እንተ ዝጅምር ኣረጋውጽ።",
    unreachable:
      "ናብ ሰርቨር ክትሰጽ ኣይከኣልካን። እቲ ኣድራሽ ናይ Tokuly ሰርቨር ምዃኑን ኣብ መስመር ምህላውካን ኣረጋውጽ።",
    notTokuly: "እዚ ናይ Tokuly ሰርቨር ኣይመስልን። ነቲ ኣድራሽ ፈትሽ።",
    notKept: "ነቲ ሰርቨር ክዓቅብ ኣይከኣልኩን። መተግበሪ ዳግም ጀምር እንደገና ፈትን።",
  },
  views: {
    label: "እይታታት",
  },
  overlays: {
    urlHidden: "(ተሓቢኡ ኣሎ — ክትርእዮ እንተ ደሊኻ «ኣርኢ» ተጣበጥ)",
    previewLead:
      "ምስ ተዓቀበ፣ እዚ ነቲ ዊጀት ከምዘርእዮ OBS ፈጺሙ ዘርኢ እዩ። ናይ ፈተነ ምልክታታት ድማ ኣብዚ ይበሃሉ።",
    previewElsewhere:
      "ናይ እዚ ዊጀት URL ካብ እትመርጾ ሰርቨር ዝተፈለየ ቦታ ዘመልክት እዩ፣ ስለዚ ኣብዚ ኣይርኢዮን።",
  },
  account: {
    signOut: "ውጻእ",
    signedInAs: "{{name}} ገቢሩ ኣሎ",
  },
  streams: {
    title: "ፈነወታት",
    empty: "ገና ፈነወታት የለውን። ብ“ፈነወ ፍጠር” ጀምር!",
    noChannelTitle: "መጀመሪያ ሰርጥ ፍጠር!",
    noChannelBody: "ቀጥታ ፈነወ ካብ ሰርጥ እዩ ዝጅምር። ኣብ መርበብ 30 ሰከንድ ጥራይ ይወስድ።",
    openWeb: "ኣብ መርበብ ፍጠር",
    reload: "እንደገና ጻዕን",
    pick: "ኣብ ጸጋም ዝርከብ ፈነወ ምረጥ",
    pickLead: "ቁልፍ ፈነወካ፣ ዕላልካን ናይ ቀጥታ ኣሃዱታትን ኣብዚ ይርከቡ።",
  },
  monitor: {
    title: "ናብ ተመልከተኛታት ዝበጽሕ",
    lead: "ካብ ናይ ሚድያ ሰርቨር ከምዝርእይዎ ተጻዊ ኣሎ። ስእልን ድምጽን እንተ ደረሱ፣ ክንደይ ድሕሪ ከምዘለውን ፈትሽ።",
    connecting: "ነቲ ስእሊ ይጽበይ ኣሎ…",
    transport: "መጻወት",
    webrtc: "ትሑት መዘግየት (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "ተመልከተኛታት ብትሑት መዘግየት ይርእዩ ኣለው",
    viewersHls: "ተመልከተኛታት ብ HLS ይርእዩ ኣለው",
  },
  archive: {
    title: "መዝገብ",
    readyLead: "ኣብ መርበብ ክትርእዮ ትኽእል፣ ዕላልካ ድማ ጎን ገጥ ዳግም ይጻወት።",
    watch: "ነቲ መዝገብ ተዓዘብ",
    none: 'ነዚ ፈነወ መዝገብ የለውን ("መዝገብ ሓዝ" ዝብል ኣጥፍአ፣ ወይስ ኣይተቀዳሰን).',
  },
  create: {
    title: "ፈነወ ፍጠር",
    titleLabel: "ኣርእስቲ",
    schedule: "ኣብ ዝቕጽል ጊዜ ክኸውን ኣዳልይ",
    when: "ዝጅምርበት ጊዜ",
    submit: "ፈነወ ፍጠር",
    submitScheduled: "ፈነወ ኣዳልይ",
  },
  edit: {
    audienceOnWeb: "እዚ ተመልከቻ (ክበብ፣ ኣዕሩኽቲ) ኣብ መርበብ ይቀየር።",
  },
  publish: {
    methodLead: "ካብዚ መተግበሪ ብቐጥታ ፈነው፣ ወይ OBS ወይ ካልእ ዘመሓላልፍ ሶፍትዌር ተጠቀም።",
    app: "ካብዚ መተግበሪ",
    denied: "ናይ ካሜራን ማይክሮፎንን ፍቃድ ዝጠፍአ እዩ። ናይ ኮምፒዩተርካ ናይ ግላዊነት ቅጥዕታት ፈትሽ",
    unsupported: "እዚ ስርዓት ካብ መተግበሪ ፈነው ኣይኽእልን። OBS ወይ ካልእ ዘመሓላልፍ ሶፍትዌር ተጠቀም",
    keepOpen:
      "እዚ መስኮት ክፉት ግደፎ። ናብ ካልእ ፈነወ እንተ ቀየርካ ወይ መተግበሪ እንተ ዘጸኣትካ፣ ምልክት ምስዳድ ይቋርጽ።",
  },
  stream: {
    goLive: "ቀጥታ ፈነው",
    end: "ፈነወ ኣብቅዕ",
    endConfirm: "ነቲ ፈነወ ኣብቅመለው? ናብ ተመልከተኛታት ይንገሮም፣ ዳግም ክጅመር ኣይኽእልን።",
    cancel: "ፈነወ ሰርዝ",
    cancelConfirm: "ነዚ ፈነወ ሰርዝ? ካብቲ መደብ ይወጽእ።",
    openPage: "ናይ ምልከቻ ገጽ ኣብ ብራውዘርካ ክፈት",
  },
  stats: {
    label: "ኣብዚ ጊዜ",
    viewers: "ዝርእዩ",
    peak: "ዝለዓለ ቁጽሪ",
    likes: "ፈቃዳት",
    gifts: "ስጦታታት",
    giftCoins: "{{formatted}} ሳንቲማት",
    uptime: "ዝጸንሐሉ ጊዜ",
  },
  chat: {
    slowMode: "ቀስ ዝብል ሞድ",
    unpin: "ምስናይ ኣውጽእ",
    unpinned: "ምስናይ ተኣልጉ",
  },
  confirm: {
    yes: "ኣጽድቕ",
    no: "ሕጂ ኣይኮነን",
  },
} satisfies Strings<typeof ja>;
