export default {
  title: "Tabula",
  compose: "Scribe notam",
  settings: "Optiones tabulae",
  removed: "Columna remota",
  undo: "Retrahe",

  off: {
    title: "Vide omnia simul in tabula!",
    body: "Ordina lineas temporis, nuntios, colloquia et tabulam iuxta se. Etiam cum claviatura sola operatur!",
    turnOn: "Tempta tabulam",
  },
  narrow: {
    title: "Tabula pro scriniis latis est",
    body: "Aperi eam in magno scrinio computatri!",
    back: "Retro ad tabulam",
  },
  empty: {
    title: "Adde columnas ut tabulam tuam aedifices!",
    body: "Ordina tot visus quot vis.",
  },
  unknown: {
    title: "Haec columna non iam praesto est",
    body: "Remove eam ex eius menu.",
  },

  columns: {
    "notes-home": "Domus",
    "notes-following": "Sequens",
    "notes-global": "Notae omnium",
    "notes-mentions": "Mentiones",
    "notes-hashtag": "Hashtag",
    "notes-list": "Index",
    "notes-antenna": "Antenna",
    notifications: "Nuntii",
    "chat-conversation": "Colloquium",
    "chat-inbox": "Capsa colloquii",
    map: "Tabula",
  },

  add: {
    title: "Adde columnam",
    lead: "Elige quod vis iuxta alia videre.",
    notes: "Notae",
    other: "Alia",
    pickHashtag: "Elige hashtag",
    pickList: "Elige indicem",
    pickAntenna: "Elige antennam",
    pickConversation: "Elige colloquium",
    confirm: "Adde",
    added: "Columna addita",
  },

  hashtag: { placeholder: "tokuly" },
  pick: { search: "Quaere", empty: "Nihil inventum" },

  width: { narrow: "Angusta", medium: "Media", wide: "Lata" },
  menu: {
    label: "Optiones columnae",
    moveLeft: "Move sinistrorsum",
    moveRight: "Move dextrorsum",
    width: "Latitudo",
    sound: "Sonus pro novis elementis",
    refresh: "Renova",
    scrollTop: "Ad summum",
    remove: "Remove",
  },

  notifications: { open: "Aperi nuntios" },
  chat: { open: "Aperi colloquium", openInbox: "Aperi capsam colloquii" },
  map: { open: "Aperi tabulam plenam" },

  settings: {
    title: "Optiones tabulae",
    lead: "Quomodo tabula se gerit.",
    center: "Centra columnas cum est spatium extra",
    sound: "Lude sonum pro novis elementis",
    done: "Factum",
  },

  a11y: {
    move: "Move columnam",
    moved: "Mota ad positionem {{index}} ex {{total}}",
    over: "Super {{name}}",
    columns: "Columnae tabulae",
  },
} as const;
