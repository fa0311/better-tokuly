export default {
  title: "Deck",
  compose: "Note likʰ",
  settings: "Deck settings",
  removed: "Column hatə-da",
  undo: "Wapas gə",

  off: {
    title: "Sab ek-sit deck-wei tsək!",
    body: "Timeline, suchana, chat əŋ map ek-sit rəkʰ. Keyboard matra-mi pani cal-n!",
    turnOn: "Deck tsək",
  },
  narrow: {
    title: "Deck caura screen-əi lagi ho",
    body: "Computer-əi thulo screen-wei kʰol!",
    back: "Map-wei wapas",
  },
  empty: {
    title: "Column tɔŋ əŋ deck bənə!",
    body: "Man pərə-nəi jati view ek-sit rəkʰ.",
  },
  unknown: {
    title: "I column abə gəi-n",
    body: "I-əi menu-a hatə.",
  },

  columns: {
    "notes-home": "Home",
    "notes-following": "Follow gə-da",
    "notes-global": "Sab-əi note-nu",
    "notes-mentions": "Ullekʰ-nu",
    "notes-hashtag": "Hashtag",
    "notes-list": "List",
    "notes-antenna": "Antenna",
    notifications: "Suchana-nu",
    "chat-conversation": "Chat",
    "community-threads": "Samudaay",
    "community-events": "Gʰatna-nu",
    "map-friends": "Map",
  },

  add: {
    heading: "Column tɔŋ",
    search: "Kə rəkʰ-n man dai-n?",
    categories: {
      notes: "Note-nu",
      notifications: "Suchana-nu",
      chat: "Chat",
      communities: "Samudaay-nu",
      map: "Map",
    },
    notes: {
      home: { name: "Home", description: "Təi home timeline" },
      following: { name: "Follow gə-da", description: "Follow gə-da amə-əi post" },
      global: { name: "Sab-əi note-nu", description: "Server-əi public post" },
      mentions: { name: "Ullekʰ-nu", description: "Tə-da ullekʰ gə-da note" },
      hashtag: { name: "Hashtag", description: "Ek hashtag-əi post" },
      list: { name: "List", description: "Ek amə list-əi post" },
      antenna: { name: "Antenna", description: "Antenna-mi mil-da post" },
    },
    notifications: {
      notifications: { name: "Suchana-nu", description: "Təi hal-əi suchana" },
    },
    chat: {
      conversation: { name: "Chat", description: "Ek chat khula rəkʰ" },
    },
    communities: {
      threads: { name: "Samudaay", description: "Ek samudaay-əi thread-nu" },
      events: { name: "Gʰatna-nu", description: "Ek samudaay-əi aba-nəi gʰatna" },
    },
    map: {
      friends: { name: "Map", description: "Saathi-nu kaha-n dai-n" },
    },
  },

  picker: {
    search: "Tsək",
    empty: "Kici gəi-n",
    notes: {
      hashtag: { title: "Kɔn hashtag?", placeholder: "hashtag" },
      list: { title: "Kɔn list?", empty: "Abə list gəi-n" },
      antenna: { title: "Kɔn antenna?", empty: "Abə antenna gəi-n" },
    },
    chat: { title: "Kɔn chat?", empty: "Abə chat gəi-n" },
    community: { title: "Kɔn samudaay?", empty: "Abə samudaay-wei jor-da gəi-n" },
  },

  config: {
    title: "Column settings",
    width: "Caura",
    narrow: "Sano",
    medium: "Bic",
    wide: "Caura",
    moveLeft: "Baya sar",
    moveRight: "Daya sar",
    remove: "Column hatə",
  },
} as const;
