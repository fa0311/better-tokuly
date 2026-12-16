import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Tumbuka ku kompyuta yenu!",
    lead: "Tumbukila ne OBS ne kutala myanda ya kusumba. Wingile ne akaunti yenu ya Tokuly pa kutandikila.",
    start: "Wingile ne kisaka kenu",
    starting: "Kulongolola…",
    codeTitle: "Kwasha kodi eyi mu kisaka kenu",
    codeLead:
      "Kisaka kenu kibulula dibu ji Tokuly dya kwashila. Mwamona kodi yimwe, finya “Kwasha”.",
    codeLabel: "Kodi ya kwashila",
    openAgain: "Bulula kisaka hapya",
    copyLink: "Kopa ulufu",
    linkCopied: "Kopile ulufu!",
    waiting: "Kulindila kwashi kwenu…",
    expiresIn: "Yapwa mu {{minutes}} minite",
    cancel: "Lekela",
    denied: "Kwingila kwakandikibwe. Mwatandika nwe, ela hapya.",
    expired: "Kodi yapwa. Ndi nkulomba, tandika hapya.",
    failed: "Kwingila kwapangile. Taluka kikalulilo kenu ne ela hapya.",
    notRemembered:
      "Kibugu kya mafungu kya kompyuta eyi takalapo, ndo ukekwingila hapya musangi.",
    safety: "Kadi usangila kodi ne muntu. Kisaka kenu nkay ikekwingidila.",
  },
  server: {
    title: "Serva wa bunyi?",
    lead: "Muntu yonsu udi mwa kwimika serva wa Tokuly. Kwilamu aderesi yenu (nga tokuly.example).",
    label: "Aderesi ya serva",
    submit: "Kubwelako ne serva ewu",
    checking: "Kutaluka serva…",
    change: "Hindula serva",
    back: "Bwela",
    invalid:
      "Kakyi kakamunyinga aderesi. Kwilamu nga tokuly.example anyi https://tokuly.example.",
    insecure: "Serva wa https nkayi udi mwa kusebela. Taluka ne aderesi yatandikila ne https://.",
    unreachable:
      "Kakapangile kufika ku serva. Taluka ne aderesi ndyendya serva wa Tokuly, ne ne udi ne intanete.",
    notTokuly: "Kakyi kasanganyi bu serva wa Tokuly. Taluka aderesi.",
    notKept: "Kakapangile kulama serva. Yambulula pulogilamu ne ela hapya.",
  },
  views: {
    label: "Kumona",
  },
  overlays: {
    urlHidden: "(kafiha — finya mona pa kumona)",
    previewLead:
      "Pa kulama, kyi kumonya kintu nka OBS ikimona. Bimanyishi bya kuteka bidi muno.",
    previewElsewhere:
      "URL ya kintu eki yalumbuila ku mupantu mukuwo, ndo kayimoneki muno.",
  },
  account: {
    signOut: "Tulumuka",
    signedInAs: "Udi wakwingila bu {{name}}",
  },
  streams: {
    title: "Matumbuka",
    empty: "Matumbuka takalapo. Tangila ne “Panga lutumbuka”!",
    noChannelTitle: "Panga tshandelu kumpala!",
    noChannelBody: "Udi utumbukila mu tshandelu. Kikuata sekunde 30 pa web.",
    openWeb: "Kipange pa web",
    reload: "Loda hapya",
    pick: "Sungula lutumbuka ku lumonso",
    pickLead: "Kifungu kya kutumbuka, kusumba ne tubalu twa mubidu bidi muno.",
  },
  monitor: {
    title: "Bintu bi batadi bapeta",
    lead: "Bikaluwa ku serva wa media nka batadi bakaluwa. Taluka ne tshifwiko ne diji bifika, ne bule bwa kushala nyuma.",
    connecting: "Kulindila tshifwiko…",
    transport: "Kubwellula",
    webrtc: "Kashalakanyina kakese (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Batadi batala ne kashalakanyina kakese",
    viewersHls: "Batadi batala ne HLS",
  },
  archive: {
    title: "Kilala",
    readyLead: "Kitala pa web, ne kusumba kukibwelwilwa ku mbazu yayo.",
    watch: "Tala kilala",
    none: 'Lutumbuka elu kalu ne kilala ("Lama kilala" wakabipa, anyi kakuakalembwa).',
  },
  create: {
    title: "Panga lutumbuka",
    titleLabel: "Mutwe",
    schedule: "Longolola bwa kunyima",
    when: "Yatandika pa",
    submit: "Panga lutumbuka",
    submitScheduled: "Teka lutumbuka",
  },
  edit: {
    audienceOnWeb: "Bantu batala (tshibungu, balunda ba kufuka) bashintulwa pa web.",
  },
  publish: {
    methodLead: "Tumbukila mwimwe mu pulogilamu eyi, anyi usadile OBS anyi mukuwo.",
    app: "Ku pulogilamu eyi",
    denied: "Kamera ne maikrofoni kabiakalelela. Taluka misebo a tshisokomenu a kompyuta yenu",
    unsupported: "Sisteme eyi kayikwela kutumina kubidi kwa pulogilamu. Sadila OBS anyi mukuwo",
    keepOpen:
      "Ila direbe eyi dibulula. Mwasebukila ku lutumbuka lukuwo anyi umina pulogilamu, kutuma kwayimina.",
  },
  stream: {
    goLive: "Tumbuka",
    end: "Jiminja lutumbuka",
    endConfirm: "Jiminja lutumbuka? Batadi bikwambilwa, ne kakuakutwalilila.",
    cancel: "Lekela lutumbuka",
    cancelConfirm: "Lekela lutumbuka elu? Lwafumisha mu ndongolwelo ya matungu.",
    openPage: "Bulula dibu dya kutala mu kisaka kenu",
  },
  stats: {
    label: "Mpind'eyi",
    viewers: "Batala",
    peak: "Bukumbulu",
    likes: "Kusakidila",
    gifts: "Bipewa",
    giftCoins: "{{formatted}} mapoyi",
    uptime: "Bukoko bwa kutumbuka",
  },
  chat: {
    slowMode: "Ndelo ya kashalakanyina",
    unpin: "Fumya kipikilu",
    unpinned: "Kipikilu kifumibwe",
  },
  confirm: {
    yes: "Eyó",
    no: "Ku mpind'eyi",
  },
} satisfies Strings<typeof ja>;
