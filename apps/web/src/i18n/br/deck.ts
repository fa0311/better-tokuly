export default {
  title: "Plankenn",
  compose: "Skrivañ un notenn",
  settings: "Arventennoù ar blankenn",
  removed: "Bann dilamet",
  undo: "Nullañ",

  off: {
    title: "Gwelit pep tra a-gostez war ar blankenn!",
    body: "Lakit red-amzerioù, kemennoù, flapoù hag ar gartenn an eil e-kichen egile. Labourat a ra gant ar c'hlavier hepken ivez!",
    turnOn: "Klask ar blankenn",
  },
  narrow: {
    title: "Ar blankenn a zo evit skrammoù ledan",
    body: "Digorit anezhi war skramm bras un urzhiataer!",
    back: "Distreiñ d'ar gartenn",
  },
  empty: {
    title: "Ouzhpennit bannoù evit sevel ho plankenn!",
    body: "Lakit kement gwel ha ma fell deoc'h.",
  },
  unknown: {
    title: "N'eo ket hegerz ar bann-mañ ken",
    body: "Tennañ anezhañ eus e lañser.",
  },

  columns: {
    "notes-home": "Degemer",
    "notes-following": "O heuliañ",
    "notes-global": "Notennoù an holl",
    "notes-mentions": "Menegoù",
    "notes-hashtag": "Hashtag",
    "notes-list": "Roll",
    "notes-antenna": "Antenn",
    notifications: "Kemennoù",
    "chat-conversation": "Flap",
    "community-threads": "Kumuniezh",
    "map-friends": "Kartenn",
  },

  add: {
    title: "Ouzhpennañ ur bann",
    action: "Ouzhpennañ {{title}}",
    kind: {
      notes: "Notennoù",
      notifications: "Kemennoù",
      chat: "Flap",
      community: "Kumuniezh",
      map: "Kartenn",
    },
    hashtag: "Hashtag",
    hashtagPlaceholder: "da sk. tokuly",
    pick: "Dibab unan…",
    noLists: "N'ho peus roll ebet c'hoazh",
    noAntennas: "N'ho peus antenn ebet c'hoazh",
    noConversations: "N'ho peus kaozeadenn ebet c'hoazh",
    noCommunities: "N'emaoc'h e kumuniezh ebet c'hoazh",
  },

  menu: {
    title: "Lañser ar bann {{title}}",
    action: "Lañser ar bann",
    width: "Ledander ar bann",
    moveLeft: "Fiñval a-gleiz",
    moveRight: "Fiñval a-zehoù",
    remove: "Tennañ ar bann",
  },

  mobile: {
    title: "Ar blankenn a zo evit skrammoù ledan",
    body: "Implijit ar merdeer izelañ evit mont etre ar pajennoù war ar pellgomzer-mañ.",
  },

  a11y: {
    move: "Riklit evit adurzhiañ {{title}}. Gant ar c'hlavier, pouezit war egor evit tapout, ar biroù evit fiñval, ha kas pe egor evit leuskel.",
    grabbed: "Tapet {{title}}. Lec'hiadur {{index}} eus {{total}}. Implijit ar biroù kleiz/dehoù.",
    moved: "Fiñvet {{title}} da lec'hiadur {{index}} eus {{total}}.",
    dropped: "Leusket {{title}} e lec'hiadur {{index}} eus {{total}}.",
    cancelled: "Adurzhiañ nullet.",
  },
} as const;
