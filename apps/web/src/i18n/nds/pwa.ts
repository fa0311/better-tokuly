export default {
  title: "As en App bruken",
  // The row in the settings list that leads here.
  settingsRow: { title: "As en App bruken", hint: "Startsiet, offline, Spieker" },

  banner: {
    label: "To de Startsiet tofögen",
    title: "To dien Startsiet tofögen!",
    body: "Geiht mit een Tipp apen, mit Narichten",
    inAppBody: "Maak dat in Safari apen, üm dat totofögen",
    install: "Tofögen",
    howTo: "Wo?",
    dismiss: "Later",
  },

  install: {
    installedTitle: "Du brukst de App!",
    installedBody: "Maak se jümmers apen vun dat Ikon op dien Startsiet.",
    justInstalledTitle: "To dien Startsiet tofögt!",
    justInstalledBody: "Vun nu an maakst du Tokuly vun sien Ikon op dien Startsiet apen.",
    title: "Fög Tokuly to dien Startsiet to!",
    perks: {
      fast: "Een Tipp op dat Ikon un dat is apen",
      push: "Narichten, wenn dien Frünnen wat vörhebbt",
      calm: "Blievt cool bi en swack Verbinnen",
    },
    install: "Installeren",
    howTo: "Wies mi, wo ik dat tofögen kann",
    hints: {
      menu: "Wähl „App installeren“ oder „To de Startsiet tofögen“ in't Menü vun dien Browser.",
      macDock: "In Safari sien Menüleisten wähl Datei → „To'n Dock tofögen“.",
      none: "Disse Browser kann keen Apps installeren. Versöök Safari op't iPhone oder Chrome op Android un op'n Rechner.",
    },
    installedToast: "To dien Startsiet tofögt! 🎉",
  },

  guide: {
    title: "Tokuly to de Startsiet tofögen",
    lead: "Dree Schritter un Tokuly geiht as en App!",
    inApp: {
      title: "Toeerst in Safari apenmaken",
      body: "Dat lett sik nich vun binnen disse App tofögen. Wähl „In Safari apenmaken“ in't Menü, oder kopeer den Link un füg em in Safari in.",
      copy: "Link koperen",
      copied: "Kopeert! Füg dat in Safari in",
      copyFailed: "Kunn nich koperen… hool de Adress lang af, üm se to koperen",
    },
    steps: {
      share: {
        title: "Tippen op den Deel-Knapp",
        safari: "De is in Safari sien Leisten. Wenn du em nich sehn kannst, kiek in „…“ rin.",
        browser: "De is blangen de Adressleisten.",
      },
      add: { title: "Wähl „To de Startsiet tofögen“", body: "Scroll na ünnen, üm dat to finnen." },
      confirm: { title: "Tippen op „Tofögen“ baven rechts", body: "Un Tokuly is op dien Startsiet!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Koperen",
      addToHome: "To de Startsiet tofögen",
      bookmark: "Lesezeke tofögen",
      cancel: "Afbreken",
      add: "Tofögen",
    },
    done: "Verstahn!",
  },

  status: {
    title: "Jüst nu",
    install: {
      label: "Installeert",
      yes: "Jo",
      no: "Noch nich",
      yesHint: "Du kiekt op de installeerte App.",
      noHint: "Du kiekt Tokuly in en Browser an.",
    },
    push: {
      label: "Push-Narichten",
      on: "An",
      off: "Ut",
      blocked: "Blockert",
      unsupported: "Nich ünnerstütt",
      onHint: "Dit Gerät kriggt dien Narichten, ok wenn Tokuly to is.",
      offHint: "Mak se an, üm glick vun dien Frünnen to hören.",
      blockedHint: "De Instellen vun dien Browser blockert Narichten för disse Siet.",
      unsupportedHint: "Disse Browser ünnerstütt keen Push-Narichten.",
      needsInstallHint: "Op iPhone un iPad gaht de Narichten, wenn Tokuly op dien Startsiet is.",
      open: "Narichten-Instellen apenmaken",
    },
    offline: {
      label: "Offline praat",
      ready: "Praat",
      preparing: "Warrt praat maakt",
      unsupported: "Nich ünnerstütt",
      readyHint:
        "Wenn de Verbinnen weg is, kummt en Wachtsiet un bringt di denn vun sülvst torüch.",
      preparingHint: "Bald praat.",
      unsupportedHint: "Ahn Verbinnen wiest dissen Browser sien egen Fehlersiet.",
    },
    version: {
      label: "Verschoon",
      latest: "Op'n neiesten Stand",
      update: "Update praat",
      latestHint: "Du hest de neieste Tokuly.",
      updateHint: "Dat gifft en niege Verschoon. Dat Aktualiseren laadt disse Siet nieg.",
      check: "Prööven",
      apply: "Aktualiseren",
      upToDate: "Du hest de neieste Verschoon!",
    },
  },

  storage: {
    title: "Spieker",
    lead: "Wieviel Tokuly op dissen Gerät spiekert.",
    used: "in Bruuk",
    of: "vun de {{quota}}, de dat bruken dröff",
    meter: "Spieker in Bruuk",
    unknown: "Disse Browser seggt nich, wieviel in Bruuk is.",
    files: "Dateien, de för't gauere Apenmaken spiekert sünd: {{count}}",
    clear: "Offline-Daten löschen",
    clearTitle: "Offline-Daten löschen?",
    clearBody:
      "Dat löscht de Dateien, de för't gauere Apenmaken spiekert sünd, un maakt Platz free. Dien Konto un Narichten blievt. Blots de nächste Start kann en beten länger duern.",
    clearConfirm: "Löschen",
    cleared: "Offline-Daten löscht!",
    clearFailed: "Dat hett nich klappt… versöök dat nochmaal",
  },

  update: {
    toast: "Dat gifft en niege Verschoon!",
    reload: "Aktualiseren",
    later: "Later",
  },

  offline: {
    label: "Du büst offline",
  },
} as const;
