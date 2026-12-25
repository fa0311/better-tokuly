import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Tangaza live uhereye kuri mudasobwa yawe!",
    lead: "Koresha Live yawe iruhande rwa OBS kandi ukurikirane ibiganiro. Injira ukoresheje konti yawe ya Tokuly kugira ngo utangire.",
    start: "Injira ukoresheje ubori wawe",
    starting: "Birimo kwitegura…",
    codeTitle: "Emeza iyi kode muri ubori wawe",
    codeLead:
      "Ubori wawe ufungura ipaji y'ubwemezi ya Tokuly. Niba yerekana kode imwe, kanda “Emeza”.",
    codeLabel: "Kode y'ubwemezi",
    openAgain: "Fungura ubori nanone",
    copyLink: "Koporora umurongo",
    linkCopied: "Umurongo wakoporowe!",
    waiting: "Tegereza ubwemezi bwawe…",
    expiresIn: "Iragira mu min {{minutes}}",
    cancel: "Reka",
    denied: "Kwinjira byanzwe. Niba ari wowe wabitangije, ongera ugerageze.",
    expired: "Iyi kode yagiye igihe. Subira utangire.",
    failed: "Ntibyashobotse kwinjira. Reba umurongo wawe maze wongere ugerageze.",
    notRemembered:
      "Ububiko bw'urufunguzo rwa iyi mudasobwa ntiraboneka, bityo uzakenera kwinjira nanone ubutaha.",
    safety: "Ntugabanye iyi kode n'umuntu. Ubori wawe wenyine ni wo wagufasha kwinjira.",
  },
  server: {
    title: "Ni serveri yihe?",
    lead: "Umuntu wese ashobora kugira serveri ya Tokuly. Injiza aderesi yawe (urugero: tokuly.example).",
    label: "Aderesi ya serveri",
    submit: "Huza na iyi serveri",
    checking: "Birimo kugenzura serveri…",
    change: "Hindura serveri",
    back: "Subira inyuma",
    invalid:
      "Ibi ntabwo bisa n'aderesi. Injiza nka tokuly.example cyangwa https://tokuly.example.",
    insecure: "Ni serveri za https gusa zishobora gukoreshwa. Reba ko aderesi itangira na https://.",
    unreachable:
      "Ntibyashobotse kugera kuri serveri. Reba ko aderesi ari iya serveri ya Tokuly kandi ko uri kuri murongo.",
    notTokuly: "Iyi ntabwo iboneka nka serveri ya Tokuly. Reba aderesi.",
    notKept: "Ntibyashobotse kubika serveri. Subiza porogaramu kandi wongere ugerageze.",
  },
  views: {
    label: "Abareba",
  },
  overlays: {
    urlHidden: "(byahishe — kanda «erekana» kugira ngo ukibone)",
    previewLead:
      "Iyo ibitswe, ibi byerekana widget nk'uko OBS izayerekana. N'imenyesha z'igerageza nazo zigaragara hano.",
    previewElsewhere:
      "URL y'iyi widget ijya ahandi hatari serveri wahisemo, ni yo mpamvu itagaragara hano.",
  },
  account: {
    signOut: "Sohoka",
    signedInAs: "Winjiriye nka {{name}}",
  },
  streams: {
    title: "Ibitambutswa",
    empty: "Nta bitambutswa biraboneka. Tangaza umwe ukoresheje “Kora igitambutswa”!",
    noChannelTitle: "Kora umuyoboro ubanza!",
    noChannelBody: "Utangaza live uhereye ku muyoboro. Bifata amasegonda 30 kuri urubuga.",
    openWeb: "Kora umwe kuri urubuga",
    reload: "Ongera ushiremo",
    pick: "Hitamo igitambutswa ku bubamfu",
    pickLead: "Urufunguzo rwa live, ibiganiro n'imibare ya live bigaragara hano.",
  },
  monitor: {
    title: "Ibyo abareba babona",
    lead: "Ibyerekanwa biva kuri serveri y'itangazamakuru nk'uko abareba babireba. Reba niba ishusho n'ijwi bigera neza, n'uburyo batinze.",
    connecting: "Tegereza ishusho…",
    transport: "Gukina",
    webrtc: "Ukereka gake (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Abareba bareba n'ukereka gake",
    viewersHls: "Abareba bareba banyuze muri HLS",
  },
  archive: {
    title: "Ububiko",
    readyLead: "Kirebe kuri urubuga, n'ibiganiro byongera gukina iruhande rwayo.",
    watch: "Reba ububiko",
    none: 'Iki gitambutswa nta bubiko bifite ("Bika ububiko" byari byazimye, cyangwa nta kintu cyanditswe).',
  },
  create: {
    title: "Kora igitambutswa",
    titleLabel: "Umutwe",
    schedule: "Tegura kugirango kizabe nyuma",
    when: "Gutangira kuri",
    submit: "Kora igitambutswa",
    submitScheduled: "Tegura igitambutswa",
  },
  edit: {
    audienceOnWeb: "Abagenewe (uruzitiro, inshuti za hafi) bahindurirwa kuri urubuga.",
  },
  publish: {
    methodLead: "Tangaza live uhereye muri iyi porogaramu, cyangwa ukoreshe OBS cyangwa indi porogaramu y'itangazamakuru.",
    app: "Kuri iyi porogaramu",
    denied: "Kamera na mikrofoni ntibyemewe. Reba igenamiterere ry'ubuzima bwite rya mudasobwa yawe",
    unsupported: "Iyi sisitemu ntishobora kwambukiranya porogaramu. Koresha OBS cyangwa indi porogaramu y'itangazamakuru",
    keepOpen:
      "Siga iyi idirishya ifunguye. Kwimukira ku yindi live cyangwa gufunga porogaramu bihagarika kohereza.",
  },
  stream: {
    goLive: "Tangaza live",
    end: "Soza igitambutswa",
    endConfirm: "Soza igitambutswa? Abareba babimenyeshwa, kandi ntigishobora gukomeza.",
    cancel: "Hagarika igitambutswa",
    cancelConfirm: "Hagarika iki gitambutswa? Kivuye muri gahunda.",
    openPage: "Fungura ipaji yo kureba muri ubori wawe",
  },
  stats: {
    label: "Ubu nyine",
    viewers: "Barareba",
    peak: "Byinshi",
    likes: "Gukunda",
    gifts: "Impano",
    giftCoins: "Ibiceri {{formatted}}",
    uptime: "Igihe kimaze",
  },
  chat: {
    slowMode: "Uburyo buhoro",
    unpin: "Kuraho hejuru",
    unpinned: "Byakuwe hejuru",
  },
  confirm: {
    yes: "Yego",
    no: "Oya, si ubu",
  },
} satisfies Strings<typeof ja>;
