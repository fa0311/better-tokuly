import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Desktop or wa live ki yan!",
    lead: "OBS samak ta e-stream ki wa yay-itak nukar yan. Hetatpa kusu ne e-Tokuly akaunto kor oripak yan.",
    start: "Browser kor oripak",
    starting: "Etokoyki wa an…",
    codeTitle: "Browser or ta tan kodo eraman yan",
    codeLead:
      "Browser Tokuly eraman sos maka kusu ne. Uo-iki kodo nukar yakun, “Eraman” kor yan.",
    codeLabel: "Eramasu wa kusu ne kodo",
    openAgain: "Browser suy maka",
    copyLink: "Rink kopi",
    linkCopied: "Rink a=kopi wa!",
    waiting: "E-eraman terap wa an…",
    expiresIn: "{{minutes}} pun okaketa okere kusu ne",
    cancel: "Isamka",
    denied: "Oripak a=erampeutek wa. Eani hetatpa ki wa yakun, suy ki yan.",
    expired: "Kodo okere wa. Suy hetatpa yan.",
    failed: "Oripak easkay somo ki. Rink nukar wa suy ki yan.",
    notRemembered:
      "Tan kompyuta keychain a=eywanke easkay somo ki, tane or wa oskoni suy oripak e-eiwanke kusu ne.",
    safety: "Kodo iteki nep ne yakka or ta koropare yan. Eani browser patek e-oripak kusu ne.",
  },
  server: {
    title: "Inan saba ya?",
    lead: "Nep ne yakka Tokuly saba ki easkay. E-saba adiresu nuye yan (e.g. tokuly.example).",
    label: "Saba adiresu",
    submit: "Tan saba or ta rink",
    checking: "Saba nukar wa an…",
    change: "Saba aysirikare",
    back: "Hosari",
    invalid:
      "Tanpe adiresu kor nukar somo ki. tokuly.example a=eywanke https://tokuly.example kor no nuye yan.",
    insecure: "https saba patek a=eywanke easkay. Adiresu https:// kor hetatpa ya nukar yan.",
    unreachable:
      "Saba or ta ek easkay somo ki. Adiresu Tokuly saba ne ya, e-online ne ya nukar yan.",
    notTokuly: "Tanpe Tokuly saba kor nukar somo ki. Adiresu nukar yan.",
    notKept: "Saba somoho easkay somo ki. App suy hetatpa wa suy ki yan.",
  },
  views: {
    label: "Nukar usa utar",
  },
  overlays: {
    urlHidden: "(a=nuina wa an — nukar kusu ne nukarte kor yan)",
    previewLead:
      "Somoho okaketa, OBS nukar kusu ne kor no tan widget nukar kusu ne. Tesuto alert utar ne yakka tanta nukar kusu ne.",
    previewElsewhere:
      "Tan widget URL e-numke wa saba somo usa or ta an, tane or wa tanta nukarte somo ki.",
  },
  account: {
    signOut: "Soyenpa",
    signedInAs: "{{name}} ne wa oripak wa an",
  },
  streams: {
    title: "Stream utar",
    empty: "Naa stream somo an. “Stream kar” kor hetatpa yan!",
    noChannelTitle: "Hetatpa channel kar yan!",
    noChannelBody: "Channel or wa live ki kusu ne. Web or ta 30 byou pakno ne.",
    openWeb: "Web or ta kar yan",
    reload: "Suy kor",
    pick: "Harka or wa stream numke yan",
    pickLead: "Stream ki, yay-itak newa tane an suuji utar tanta nukar kusu ne.",
  },
  monitor: {
    title: "Nukar kur utar hemanta nukar ya",
    lead: "Nukar kur utar nukar kor no media saba or wa hekatupa kusu ne. Noto newa hawe ek wa an ya, hemanta okaketa an ya nukar yan.",
    connecting: "Noto terap wa an…",
    transport: "Hekatupa i",
    webrtc: "Osonno tere (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Nukar kur utar osonno tere no nukar",
    viewersHls: "Nukar kur utar HLS kor nukar",
  },
  archive: {
    title: "Archive",
    readyLead: "Web or ta nukar, yay-itak suy hekatupa tura.",
    watch: "Archive nukar",
    none: 'Tan stream or ta archive isam ("Archive somoho" a=somoho wa an hene, nep ka rok somo ki hene).',
  },
  create: {
    title: "Stream kar",
    titleLabel: "Re",
    schedule: "Okaketa kusu ne paki ari",
    when: "Hetatpa paki",
    submit: "Stream kar",
    submitScheduled: "Stream paki ari",
  },
  edit: {
    audienceOnWeb: "Tan nukar kur utar (risuto, pirka tunkor utar) web or ta aysirikare kusu ne.",
  },
  publish: {
    methodLead: "Tan app or wa tane live ki, a=eywanke OBS a=eywanke mosma encoder a=eywanke yan.",
    app: "Tan app or wa",
    denied: "Kamera newa maik eraman somoho wa an. Kompyuta aynupirka sette nukar yan",
    unsupported: "Tan sisutemu app or wa omare easkay somo. OBS a=eywanke mosma encoder a=eywanke yan",
    keepOpen:
      "Tan window maka wa somoho yan. Mosma stream or ta paye a=eywanke app seske yakun omare a=tetus kusu ne.",
  },
  stream: {
    goLive: "Live hetatpa",
    end: "Stream okere",
    endConfirm: "Stream okere ya? Nukar kur utar a=nure kusu ne, suy hetatpa easkay somo.",
    cancel: "Stream isamka",
    cancelConfirm: "Tan stream isamka ya? Paki ari usa or wa isam kusu ne.",
    openPage: "Browser or ta nukar sos maka",
  },
  stats: {
    label: "Tane an",
    viewers: "Nukar wa an",
    peak: "Iyotta inne",
    likes: "Erampokiwen",
    gifts: "Oripak utar",
    giftCoins: "{{formatted}} koin",
    uptime: "Ki wa an paki",
  },
  chat: {
    slowMode: "Slow mode",
    unpin: "Attus emaka",
    unpinned: "Attus a=emaka wa",
  },
  confirm: {
    yes: "E",
    no: "Tane somo",
  },
} satisfies Strings<typeof ja>;
