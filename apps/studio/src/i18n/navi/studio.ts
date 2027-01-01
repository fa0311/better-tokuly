import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Sngä'i txanlokxet ta ngeyä tskxekeng!",
    lead: "Tìkangkem si ngeyä säfpìlvi 'awsiteng hu OBS ulte nìn pängkxot. Fpxäkìm fa ngeyä Tokulyu tìngäzìk fte sngä'i.",
    start: "Fpxäkìm fa ngeyä pängkxotseng",
    starting: "Alìm si…",
    codeTitle: "Latem fìtxoat mì ngeyä pängkxotseng",
    codeLead:
      "Ngeyä pängkxotseng piak si Tokulyuä latemä pängkxotsengit. Txo wìntxu txoat ateng, 'ampi “Latem”.",
    codeLabel: "Tìlatemä txoa",
    openAgain: "Piak si pängkxotsengit nìmun",
    copyLink: "Kop fya'ot",
    linkCopied: "Fya'o kopol!",
    waiting: "Pey fpi ngeyä tìlatem…",
    expiresIn: "Ham mì {{minutes}} min",
    cancel: "Ftang",
    denied: "Säfpxäkìm ke latemä. Txo nga sngä'i tsat, fmi nìmun.",
    expired: "Txoayä krr skola'a. Rutxe sngä'i nìmun.",
    failed: "Ke tsun fpxäkìm. Nìn ngeyä tìyemstokxit ulte fmi nìmun.",
    notRemembered:
      "Fìtskxekengyä sä'o a zong ke lu fìtsengmì, ha nga zene fpxäkìm nìmun trr ahay.",
    safety: "Kawkrr ke kä'ängko txoat. Nì'aw ngeyä pängkxotseng tìng ngati fpxäkìm.",
  },
  server: {
    title: "Pehem tsenge?",
    lead: "Frapo tsun ngop Tokulyu tsengit. Pamrel si ngeyä tsengeyä tsengit (natken tokuly.example).",
    label: "Tsengeyä tseng",
    submit: "Yemstokx fìtsengur",
    checking: "Nìn tsengit…",
    change: "Latem tsengit",
    back: "Tätxaw",
    invalid:
      "Fì'u ke lu na tseng asìltsan. Pamrel si na tokuly.example fu https://tokuly.example.",
    insecure: "Nì'aw https aytsenge tsun saru. Nìn san tsenge sngä'i fa https:// sìk.",
    unreachable:
      "Ke tsun tsive'a tsengit. Nìn san tsenge lu Tokulyu tsenge ulte nga lu mì kifkey sìk.",
    notTokuly: "Fì'u ke lu na Tokulyu tsenge. Nìn tsengit.",
    notKept: "Ke tsun zong tsengit. Sngä'i ilvut nìmun ulte fmi nìmun.",
  },
  views: {
    label: "Aynìn",
  },
  overlays: {
    urlHidden: "(vawnìn — 'ampi wìntxu fte tse'a tsat)",
    previewLead:
      "Krra zolup, fì'u wìntxu sìkangkemvit pxelì'ue na OBS tsun tse'a. Säfmi aystxel tsengmì livu fìtsengmì nìteng.",
    previewElsewhere:
      "Fìsìkangkemviä URL lu tsenge alahe mì tsenge a nga ftxoley, ha ke wìntxu fìtsengmì.",
  },
  account: {
    signOut: "Hum",
    signedInAs: "Mì ayoe na {{name}}",
  },
  streams: {
    title: "Ayfnesänumvi",
    empty: "Kea ayfnesänumvi mi set. Sngä'i 'awit fa “Ngop fnesänumvit”!",
    noChannelTitle: "Ngop tsengevit nì'awve!",
    noChannelBody: "Nga tsun txanlokxe ta tsengevi. Fì'u 'ì'awn 30 aysekund mì pängkxotsengmì.",
    openWeb: "Ngop 'awit mì pängkxotsengmì",
    reload: "Sngelawa nìmun",
    pick: "Ftxey fnesänumvit mì 'eyng",
    pickLead: "Ayoeyä fnesänumviä sä'o, pängkxo sì ayholpxay atxanlokxe tsengmì livu fìtsengmì.",
  },
  monitor: {
    title: "Pehem aysute tse'a",
    lead: "Sngä'i ta sìrelä tsenge pxelì'ue na aysute nìn tsat. Nìn san rel sì pam za'u, sì pefya lu hìmtxan pay.",
    connecting: "Pey fpi relit…",
    transport: "Sngä'i",
    webrtc: "Pay krr nì'it (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Aysute nìn mì pay krr nì'it",
    viewersHls: "Aysute nìn fa HLS",
  },
  archive: {
    title: "Säpung",
    readyLead: "Nìn tsat mì pängkxotsengmì, hu pängkxo a sngä'i nìmun 'awsiteng.",
    watch: "Nìn säpungit",
    none: 'Fìfnesänumvi ke ngeyn säpungit ("Zong säpungit" tstu si, fu kea kem zongol).',
  },
  create: {
    title: "Ngop fnesänumvit",
    titleLabel: "Tstxo",
    schedule: "Krrpe' fpi trr ahay",
    when: "Sngä'i mì",
    submit: "Ngop fnesänumvit",
    submitScheduled: "Krrpe' fnesänumvit",
  },
  edit: {
    audienceOnWeb: "Fìtse'a (yol, eyktan 'eylan) leykatem si mì pängkxotsengmì.",
  },
  publish: {
    methodLead: "Sngä'i txanlokxet fìtsengmì nìfya'o, fu sar OBS fu sìkangkemvi alahe.",
    app: "Ta fìilvu",
    denied: "Kì'ong sì mikyä tseng lu tstu si. Nìn ngeyä tskxekengyä tìngäzìkä sleykivu",
    unsupported: "Fìsänumvi ke tsun fpe' txanlokxet ta ilvu. Sar OBS fu sìkangkemvi alahe",
    keepOpen:
      "Pängkxo fìtìruseyit piak. Tìlatem ne fnesänumvi alahe fu tstu si ilvut ftang si fpe'it.",
  },
  stream: {
    goLive: "Sngä'i txanlokxet",
    end: "Ftang si fnesänumvit",
    endConfirm: "Srake ftang si fnesänumvit? Aysute fmi tì'eyng, ulte ke tsun sngä'i nìmun.",
    cancel: "Ftang si fnesänumvit",
    cancelConfirm: "Srake ftang si fìfnesänumvit? Fì'u 'ärìp ta krrpe'.",
    openPage: "Piak si nìnä pängkxotsengit mì ngeyä pängkxotseng",
  },
  stats: {
    label: "Set",
    viewers: "Nìn",
    peak: "Txantsan sute",
    likes: "Sunu",
    gifts: "Aystxel",
    giftCoins: "{{formatted}} ayzìskrr",
    uptime: "Krr atxanlokxe",
  },
  chat: {
    slowMode: "Nìmweypey tìfkeytok",
    unpin: "’Aku 'ì'awnit",
    unpinned: "’Akol 'ì'awnit",
  },
  confirm: {
    yes: "Srane",
    no: "Ke set",
  },
} satisfies Strings<typeof ja>;
