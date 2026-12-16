export default {
  title: "App ne wa a=eywanke",
  // The row in the settings list that leads here.
  settingsRow: { title: "App ne wa a=eywanke", hint: "Home Screen, offline, somoho usa" },

  banner: {
    label: "Home Screen or ta mosma",
    title: "E-Home Screen or ta mosma yan!",
    body: "Sine tap kor maka, nure-i tura",
    inAppBody: "Safari or ta maka wa mosma yan",
    install: "Mosma",
    howTo: "Nekon a=ki ya",
    dismiss: "Okaketa",
  },

  install: {
    installedTitle: "Tane app a=eywanke wa an!",
    installedBody: "E-rusuy paki Home Screen or ta an ikon or wa maka yan.",
    justInstalledTitle: "Home Screen or ta a=mosma wa!",
    justInstalledBody: "Tane or wa, Home Screen or ta an Tokuly ikon or wa maka yan.",
    title: "Tokuly e-Home Screen or ta mosma yan!",
    perks: {
      fast: "Ikon or ta sine tap kor maka kusu ne",
      push: "Tunkor utar nep ka ki yakun nure-i ek kusu ne",
      calm: "Rink wen wa uturu ne yakka pirka no ki kusu ne",
    },
    install: "Install",
    howTo: "Nekon a=mosma ya nukarte yan",
    hints: {
      menu: "Browser menu or wa “Install app” a=eywanke “Add to Home screen” numke yan.",
      macDock: "Safari menu bar or ta, File → “Add to Dock” numke yan.",
      none: "Tan browser app install ki easkay somo. iPhone or ta Safari, a=eywanke Android or ta Chrome a=eywanke yan.",
    },
  },

  standalone: {
    title: "Home Screen or wa Tokuly nukar wa an",
    body: "Nure-i, cache newa mosma app sette utar pirka no ki kusu ne.",
    gotIt: "A=eraman wa!",
  },

  offline: {
    readyTitle: "Offline kusu ne etokoyki wa an",
    readyBody: "Hange no nukar wa an sos utar rink isam uturu ne yakka maka kusu ne.",
    wasOfflineTitle: "Offline wa an, tane or wa hosari wa an",
    wasOfflineBody: "Rink a=eh wa uturu nukar wa an sos utar nukar easkay wa an.",
    errorTitle: "Saba or ta ek easkay somo ki",
    errorBody: "Rink nukar wa suy ki yan, a=eywanke tane nukar wa an pe nukar yan.",
    retry: "Suy ki",
  },

  update: {
    ready: "Asir pe etokoyki wa an!",
    update: "Asirpe kar",
  },

  share: {
    received: "A=uhuyna wa pe a=uk wa",
  },

  cache: {
    title: "Cache newa somoho usa",
    lead: "Tane nukar wa an pe newa omare kusu ne fayru utar. Usa isam yakun pirka kar easkay.",
    refresh: "Suy asirpe kar",
    computing: "A=isik wa an…",
    total: "Tane a=eywanke wa an usa",
    clearAll: "Opitta isamka",
    clearConfirm: "Opitta pirka kar",
    cleared: "A=isamka wa",
    detail: "Nukar",
    clear: "Isamka",
    offlineSafe: "pirka kar yakun tane nukar wa an sos utar isam kusu ne",
    units: { b: "B", kb: "KB", mb: "MB", gb: "GB" },
    groups: {
      offline: { title: "Offline kusu ne somoho wa an", hint: "Rink isam uturu nukar kusu ne sos utar" },
      images: { title: "Noto utar & media", hint: "Tane nukar wa an noto utar" },
      video: { title: "Bideo fayru utar", hint: "Poro fayru utar pirka kar yakun usa phere kusu ne" },
      other: { title: "Mosma cache", hint: "Aeywankep a=eywanke wa an data" },
    },
    note: "Media cache yaikota a=tuypa kar kusu ne; cache ponno kar rusuy yakun settei or ta media somoho i pirka kar easkay.",
  },

  push: {
    title: "Push nure-i utar",
    lead: "Oripak wa kikay utar an a=eywanke somo an ya nukar yan, mosma usa or ta tesuto omare yan.",
    devices: "Oripak wa kikay utar",
    reload: "Suy kor",
    empty: "Push nure-i a=maka wa an kikay naa somo an.",
    lastPing: "Okaketa ping: {{time}}",
    neverPinged: "Naa ping somo ki",
    send: "Tesuto omare",
    sent: "A=omare wa",
  },
} as const;
