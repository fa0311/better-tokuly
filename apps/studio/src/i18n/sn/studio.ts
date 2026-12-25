import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Tepfenyura zvepamoyo kubva pakomputa yako!",
    lead:
      "Mhanya kutepfenyura kwako padivi peOBS uye ramba wakatarisa hurukuro. Pinda neakaundi yako yeTokuly kuti utange.",
    start: "Pinda uchishandisa bhurawuza rako",
    starting: "Kuri kugadzirira…",
    codeTitle: "Bvumira kodhi iyi mubhurawuza rako",
    codeLead:
      "Bhurawuza rako rinovhura peji rekusimbisa reTokuly. Kana richiratidza kodhi imwe chete, dzvanya “Bvumira”.",
    codeLabel: "Kodhi yekusimbisa",
    openAgain: "Vhurazve bhurawuza",
    copyLink: "Kopa chinongedzo",
    linkCopied: "Chinongedzo chakakopwa!",
    waiting: "Kumirira mvumo yako…",
    expiresIn: "Inopera mu {{minutes}} min",
    cancel: "Kanzura",
    denied: "Kupinda kwakarambwa. Kana iwe wakatanga, edza zvakare.",
    expired: "Kodhi yapera nguva. Ndapota tangazve.",
    failed: "Hatikwanisi kupinda. Tarisa kubatana kwako uye edza zvakare.",
    notRemembered:
      "Chitoro chekiyi yekomputa iyi hachipo, saka uchazofanira kupinda zvakare nguva inotevera.",
    safety: "Usambogovana kodhi. Bhurawuza rako chete ndiro rinokupinza.",
  },
  server: {
    title: "Sevha ipi?",
    lead: "Wese anogona kumhanyisa sevha yeTokuly. Isa kero yeyako (semuenzaniso tokuly.example).",
    label: "Kero yesevha",
    submit: "Batanidza kune iyi sevha",
    checking: "Kutarisa sevha…",
    change: "Shandura sevha",
    back: "Dzokera",
    invalid:
      "Izvo hazvitaridzike sekero. Inyore se tokuly.example kana https://tokuly.example.",
    insecure: "Masevha ehttps chete ndiwo anogona kushandiswa. Tarisa kuti kero inotanga ne https://.",
    unreachable:
      "Hatikwanisi kusvika kusevha. Tarisa kuti kero ndeyesevha yeTokuly uye kuti uri paIndaneti.",
    notTokuly: "Iyi haitaridzike se sevha yeTokuly. Tarisa kero.",
    notKept: "Hatikwanisi kuchengeta sevha. Tangazve app uye edza zvakare.",
  },
  views: {
    label: "Maonero",
  },
  overlays: {
    urlHidden: "(yakavanzwa — dzvanya ratidza kuti uione)",
    previewLead:
      "Kana yachengetwa, izvi zvinoratidza chishandiso chaizvo sezvinoita OBS. Zviziviso zvekuedza zvinoonekawo pano.",
    previewElsewhere:
      "URL yechishandiso ichi inonongedza kune imwe nzvimbo kunze kwe sevha yawakasarudza, saka hachiratidzwi pano.",
  },
  account: {
    signOut: "Buda",
    signedInAs: "Wapinda se {{name}}",
  },
  streams: {
    title: "Kutepfenyura",
    empty: "Hapasati paine kutepfenyura. Tanga imwe ne “Gadzira kutepfenyura”!",
    noChannelTitle: "Gadzira chiteshi kutanga!",
    noChannelBody: "Unoenda zvepamoyo kubva pachiteshi. Zvinotora masekonzi 30 pawebhu.",
    openWeb: "Gadzira imwe pawebhu",
    reload: "Rodha zvakare",
    pick: "Sarudza kutepfenyura kuruboshwe",
    pickLead: "Kiyi yekutepfenyura kwayo, hurukuro uye nhamba dzezvepamoyo zvinooneka pano.",
  },
  monitor: {
    title: "Zvinoona vaoni",
    lead:
      "Inoridzwa kubva kusevha yemidhiya nenzira iyo vaoni vanoiridza nayo. Tarisa kuti mufananidzo neruzha zvinosvika, uye kuti zvinononoka zvakadii.",
    connecting: "Kumirira mufananidzo…",
    transport: "Kuridza",
    webrtc: "Kunonoka kushoma (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Vaoni vanoona nekunonoka kushoma",
    viewersHls: "Vaoni vanoona kuburikidza neHLS",
  },
  archive: {
    title: "Arkhaivhi",
    readyLead: "Ona pawebhu, nehurukuro ichidzokororwa padivi payo.",
    watch: "Ona arkhaivhi",
    none: 'Kutepfenyura uku hakuna arkhaivhi ("Chengeta arkhaivhi" yakanga yakadzimwa, kana kuti hapana chakarekodhwa).',
  },
  create: {
    title: "Gadzira kutepfenyura",
    titleLabel: "Musoro",
    schedule: "Rongera gare gare",
    when: "Kutanga na",
    submit: "Gadzira kutepfenyura",
    submitScheduled: "Rongera kutepfenyura",
  },
  edit: {
    audienceOnWeb: "Vateereri ava (denderedzwa, shamwari dzepedyo) vanoshandurwa pawebhu.",
  },
  publish: {
    methodLead: "Enda zvepamoyo zvakananga kubva kuapp iyi, kana shandisa OBS kana imwe encoder.",
    app: "Kubva kuapp iyi",
    denied: "Kamera uye maikrofoni zvakadzimwa. Tarisa zvirongwa zvekuvanzika zvekomputa yako",
    unsupported: "Sisitimu iyi haikwanisi kutepfenyura kubva kuapp. Shandisa OBS kana imwe encoder",
    keepOpen:
      "Ramba wakavhura hwindo iri. Kuchinjira kune imwe kutepfenyura kana kuvhara app kunomisa kutumira.",
  },
  stream: {
    goLive: "Enda zvepamoyo",
    end: "Pedzisa kutepfenyura",
    endConfirm: "Pedzisa kutepfenyura? Vaoni vanoziviswa, uye hakugoni kutangazve.",
    cancel: "Kanzura kutepfenyura",
    cancelConfirm: "Kanzura kutepfenyura uku? Kuchabviswa parongwa.",
    openPage: "Vhura peji rekuona mubhurawuza rako",
  },
  stats: {
    label: "Zvino",
    viewers: "Vari kutoona",
    peak: "Yepamusoro",
    likes: "Zvinofarirwa",
    gifts: "Zvipo",
    giftCoins: "{{formatted}} mari",
    uptime: "Nguva yekushanda",
  },
  chat: {
    slowMode: "Modhi inononoka",
    unpin: "Bvisa pini",
    unpinned: "Pini yabviswa",
  },
  confirm: {
    yes: "Hongu",
    no: "Kwete izvozvi",
  },
} satisfies Strings<typeof ja>;
