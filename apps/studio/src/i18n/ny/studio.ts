import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Ulutsani zamoyo kuchokera pa kompyuta yanu!",
    lead: "Yendetsani ulutsano wanu pafupi ndi OBS ndipo muziyang'ana macheza. Lowani ndi akaunti yanu ya Tokuly kuti muyambe.",
    start: "Lowani ndi msakatuli wanu",
    starting: "Zikukonzekera…",
    codeTitle: "Vomerezeni khodi iyi mu msakatuli wanu",
    codeLead:
      "Msakatuli wanu udzatsegula tsamba lovomereza la Tokuly. Ngati likuwonetsa khodi yomweyo, dinani “Vomerezi”.",
    codeLabel: "Khodi yotsimikizira",
    openAgain: "Tsegulaniso msakatuli",
    copyLink: "Koperani ulalo",
    linkCopied: "Ulalo wakopedwa!",
    waiting: "Zikudikirira kuvomereza kwanu…",
    expiresIn: "Zidzatha pakadutsa mphindi {{minutes}}",
    cancel: "Letsani",
    denied: "Kulowako kunakanidwa. Ngati mudayambitsa nokha, yesaninso.",
    expired: "Khodi yatha. Yambitsaninso.",
    failed: "Sizinalowe. Onani kulumikizana kwanu ndipo yesaninso.",
    notRemembered:
      "Chitetezo cha makiyi a kompyuta iyi sikupezeka, choncho mudzafunika kulowa kachiwiri nthawi ina.",
    safety: "Musagawire khodiyi ndi aliyense. Msakatuli wanu yekha ndi amene angakulowetse.",
  },
  server: {
    title: "Seva iti?",
    lead: "Aliyense angayendetse seva ya Tokuly. Lowetsani adilesi ya yanu (mwachitsanzo tokuly.example).",
    label: "Adilesi ya seva",
    submit: "Lumikizani ku seva iyi",
    checking: "Zikuwunika seva…",
    change: "Sinthani seva",
    back: "Bwererani",
    invalid:
      "Izi sizikuwoneka ngati adilesi. Lowetsani monga tokuly.example kapena https://tokuly.example.",
    insecure: "Ma seva a https okha ndi omwe angagwiritsidwe ntchito. Onani kuti adilesi iyamba ndi https://.",
    unreachable:
      "Sizinathe kufikira seva. Onani kuti adilesiyo ndi ya seva ya Tokuly komanso kuti muli pa intaneti.",
    notTokuly: "Izi sizikuwoneka ngati seva ya Tokuly. Onani adilesiyo.",
    notKept: "Sizinathe kusunga seva. Yambitsaninso pulogalamuyo ndipo yesaninso.",
  },
  views: {
    label: "Mawonedwe",
  },
  overlays: {
    urlHidden: "(yabisidwa — dinani yonetsa kuti muwone)",
    previewLead:
      "Ikanagwa, iyi ikuwonetsa widget momwe OBS idzawonetsera. Zidziwitso zoyesa zikuwonekeranso pano.",
    previewElsewhere:
      "Ulalo wa widget iyi uloza kwina osati seva yomwe mwasankha, choncho suwonetsedwa pano.",
  },
  account: {
    signOut: "Tulukani",
    signedInAs: "Mwalowa ngati {{name}}",
  },
  streams: {
    title: "Maulutsano",
    empty: "Palibe maulutsano pano. Yambani imodzi ndi “Pangani ulutsano”!",
    noChannelTitle: "Pangani chanelo kaye!",
    noChannelBody: "Mumaulutsa kuchokera ku chanelo. Zimatenga masekondi 30 pa webusaiti.",
    openWeb: "Pangani pa webusaiti",
    reload: "Tsegulaniso",
    pick: "Sankhani ulutsano kumanzere",
    pickLead: "Kiyi yake ya ulutsano, macheza ndi ziwerengero za zamoyo zikuoneka pano.",
  },
  monitor: {
    title: "Zomwe owonera akuwona",
    lead: "Zikuseweredwa kuchokera ku seva ya media monga owonera amasewera. Onani ngati chithunzi ndi mawu zikufika, komanso mochedwa bwanji.",
    connecting: "Zikudikirira chithunzi…",
    transport: "Mmene zikuseweredwera",
    webrtc: "Kuchedwa kochepa (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Owonera akuyang'ana ndi kuchedwa kochepa",
    viewersHls: "Owonera akuyang'ana pa HLS",
  },
  archive: {
    title: "Zolemba zakale",
    readyLead: "Onani pa webusaiti, macheza akubwerezedwanso pambali pake.",
    watch: "Onani zolemba zakale",
    none: 'Ulutsano iyi ilibe zolemba zakale ("Sungani zolemba zakale" inali yozimitsa, kapena palibe chomwe chidajambulidwa).',
  },
  create: {
    title: "Pangani ulutsano",
    titleLabel: "Mutu",
    schedule: "Konzerani pambuyo pake",
    when: "Ziyamba pa",
    submit: "Pangani ulutsano",
    submitScheduled: "Konzani ulutsano",
  },
  edit: {
    audienceOnWeb: "Omwe akuwona (gulu, anzanu apamtima) amasinthisidwa pa webusaiti.",
  },
  publish: {
    methodLead: "Yambani zamoyo kuchokera pulogalamu ino, kapena gwiritsani OBS kapena encoder wina.",
    app: "Kuchokera ku pulogalamu ino",
    denied: "Mwayi wa kamera ndi maikrofoni wazimitsidwa. Onani zokonda zachinsinsi za kompyuta yanu",
    unsupported: "Dongosolo ili silikutha kuulutsa kuchokera mu pulogalamu. Gwiritsani OBS kapena encoder wina",
    keepOpen:
      "Siyani zenera ili latseguka. Kusinthira ku ulutsano wina kapena kutseka pulogalamu kumasiya kutumiza.",
  },
  stream: {
    goLive: "Yambani zamoyo",
    end: "Malizani ulutsano",
    endConfirm: "Malizani ulutsano? Owonera adziwitsidwa, ndipo sizingayambenso.",
    cancel: "Letsani ulutsano",
    cancelConfirm: "Letsani ulutsano uwu? Uchoka pandandanda wa nthawi.",
    openPage: "Tsegulani tsamba la owonera mu msakatuli wanu",
  },
  stats: {
    label: "Pakali pano",
    viewers: "Akuyang'ana",
    peak: "Chapamwamba",
    likes: "Zokonda",
    gifts: "Mphatso",
    giftCoins: "{{formatted}} ndalama zachitsulo",
    uptime: "Nthawi ya ulutsano",
  },
  chat: {
    slowMode: "Njira yochedwa",
    unpin: "Chotsani kukhomeredwa",
    unpinned: "Kwachotsedwa kukhomeredwa",
  },
  confirm: {
    yes: "Inde",
    no: "Pakali pano ayi",
  },
} satisfies Strings<typeof ja>;