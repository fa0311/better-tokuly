import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "ko tivni fi lo do skami!",
    lead: "ko tivni kansa la .OBS. gi'e catlu lo tavla .i ko jaspu sepi'o lo do jaspu be la .tokulis. tezu'e lo nu co'a.",
    start: "jaspu sepi'o lo do kibro tutci",
    starting: "ca'o bredi…",
    codeTitle: "ko zanru ti poi kacma'u lo do kibro tutci",
    codeLead:
      "lo do kibro tutci cu kalri lo papri be lo nu zanru pe la .tokulis. .i va'o lo nu ri jarco lo mintu kacma'u kei ko pencu zo'e po'u \"zanru\".",
    codeLabel: "birti kacma'u",
    openAgain: "za'u re'u kalri lo kibro tutci",
    copyLink: "fukpi lo judri",
    linkCopied: "mo'u fukpi lo judri!",
    waiting: "ca'o denpa lo do nu zanru…",
    expiresIn: "mo'u lo temci ba lo {{minutes}} minli",
    cancel: "sisti",
    denied: "lo nu jaspu cu se tolcru .i va'o lo nu do co'a ri kei ko za'u re'u troci.",
    expired: "lo kacma'u cu mo'u lo temci .i ko za'u re'u co'a.",
    failed: "na ka'e jaspu .i ko catlu lo do jorne gi'e za'u re'u troci.",
    notRemembered:
      "lo ckiku sorcu be ti poi skami na se kakne, seki'ubo do ba nitcu lo nu za'u re'u jaspu ca lo bavla'i.",
    safety: "noroi kansa lo kacma'u .i po'o lo do kibro tutci cu gasnu lo nu do jaspu.",
  },
  server: {
    title: "ma samtcise",
    lead: "ro prenu ka'e gasnu lo samtcise be la .tokulis. .i ko ciska lo judri be lo me do moi (mu'a tokuly.example).",
    label: "judri be lo samtcise",
    submit: "jorne ti poi samtcise",
    checking: "ca'o catlu lo samtcise…",
    change: "basti lo samtcise",
    back: "xruti",
    invalid:
      "ti na simsa lo judri .i ko ciska ri tai zo'e po'u tokuly.example ja https://tokuly.example.",
    insecure: "po'o lo samtcise be la .https. ka'e se pilno .i ko catlu lo nu lo judri cu co'a fi zo'e po'u https://.",
    unreachable:
      "na ka'e jorne lo samtcise .i ko catlu lo nu lo judri cu samtcise be la .tokulis. gi'e lo nu do jorne.",
    notTokuly: "ti na simsa lo samtcise be la .tokulis. .i ko catlu lo judri.",
    notKept: "na ka'e rejgau lo samtcise .i ko za'u re'u co'a lo tutci gi'e troci.",
  },
  views: {
    label: "vi'e",
  },
  overlays: {
    urlHidden: "(se mipri — ko pencu jarco tezu'e lo nu viska)",
    previewLead:
      "ba lo nu rejgau kei ti jarco lo tutci tai lo nu la .OBS. ba viska .i lo cipra notci cu jarco ti ji'a.",
    previewElsewhere:
      "lo URL be ti poi tutci cu judri lo drata be lo samtcise poi do cuxna, seki'ubo na se jarco ti.",
  },
  account: {
    signOut: "co'u jaspu",
    signedInAs: "se jaspu tai {{name}}",
  },
  streams: {
    title: "tivni",
    empty: "no tivni ca'o .i ko co'a pa da sepi'o zo'e po'u \"finti lo tivni\"!",
    noChannelTitle: "ko finti lo se tcidu pagbu pa moi!",
    noChannelBody: "do tivni fi lo se tcidu pagbu .i ri ze'a lo 30 snidu lo kibro tutci.",
    openWeb: "finti pa da lo kibro tutci",
    reload: "za'u re'u samymo'i",
    pick: "ko cuxna lo tivni lo zunle",
    pickLead: "lo ri tivni ckiku, lo tavla .e lo cabna namcu cu jarco ti.",
  },
  monitor: {
    title: "ma poi lo catlu prenu cu cpacu",
    lead: "se zgana fi lo midju samtcise tai lo nu lo catlu prenu cu zgana .i ko catlu lo nu lo pixra .e lo sance cu jorne, gi'e lo ni lerci.",
    connecting: "ca'o denpa lo pixra…",
    transport: "nu benji",
    webrtc: "cmalu lerci (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "lo catlu prenu cu catlu lo cmalu lerci",
    viewersHls: "lo catlu prenu cu catlu sepi'o la .HLS.",
  },
  archive: {
    title: "sorcu",
    readyLead: "ko catlu ri lo kibro tutci, se kansa lo tavla poi za'u re'u zgana.",
    watch: "catlu lo sorcu",
    none: "ti poi tivni na se ponse lo sorcu (zo'e po'u \"ralte lo sorcu\" na akti, ja no da pu se rejgau).",
  },
  create: {
    title: "finti lo tivni",
    titleLabel: "cmene",
    schedule: "platu lo bavla'i",
    when: "co'a ca",
    submit: "finti lo tivni",
    submitScheduled: "platu lo tivni",
  },
  edit: {
    audienceOnWeb: "ti poi se viska (lo liste, lo jibni pendo) cu se basti lo kibro tutci.",
  },
  publish: {
    methodLead: "ko tivni satci fi ti poi tutci, ja ko pilno la .OBS. ja lo drata benji tutci.",
    app: "fi ti poi tutci",
    denied: "lo nu curmi lo kacma .e lo mikri cu na akti .i ko catlu lo te cuxna be lo sivni pe lo do skami",
    unsupported: "ti poi ciste na ka'e tivni fi lo tutci .i ko pilno la .OBS. ja lo drata benji tutci",
    keepOpen:
      "ko ralte lo kalri be ti poi canko .i lo nu basti lo drata tivni ja ga'orgau lo tutci cu sisti lo nu benji.",
  },
  stream: {
    goLive: "co'a tivni",
    end: "sisti lo tivni",
    endConfirm: "xu sisti lo tivni .i lo catlu prenu cu se notci, gi'e na ka'e za'u re'u co'a.",
    cancel: "sisti lo tivni",
    cancelConfirm: "xu sisti ti poi tivni .i ri cliva lo platu.",
    openPage: "kalri lo catlu papri lo do kibro tutci",
  },
  stats: {
    label: "ca'o ca",
    viewers: "ca'o catlu",
    peak: "traji",
    likes: "nelci",
    gifts: "dunda",
    giftCoins: "{{formatted}} sicni",
    uptime: "temci co'a",
  },
  chat: {
    slowMode: "masno javni",
    unpin: "co'u tcita",
    unpinned: "mo'u co'u tcita",
  },
  confirm: {
    yes: "go'i",
    no: "na ca",
  },
} satisfies Strings<typeof ja>;
