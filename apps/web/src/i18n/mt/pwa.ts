export default {
  title: "Uża bħala app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Uża bħala app", hint: "L-Iskrin tad-Dar, offline, ħażna" },

  banner: {
    label: "Żid mal-Iskrin tad-Dar",
    title: "Żid mal-Iskrin tad-Dar tiegħek!",
    body: "Jinfetaħ b'tappa waħda, bin-notifiki",
    inAppBody: "Iftħu f'Safari biex iżżidu",
    install: "Żid",
    howTo: "Kif",
    dismiss: "Aktar tard",
  },

  install: {
    installedTitle: "Qed tuża l-app!",
    installedBody: "Iftħu mill-ikona fuq l-Iskrin tad-Dar tiegħek kull meta trid.",
    justInstalledTitle: "Miżjud mal-Iskrin tad-Dar tiegħek!",
    justInstalledBody: "Minn issa 'l quddiem, iftaħ Tokuly mill-ikona tiegħu fuq l-Iskrin tad-Dar tiegħek.",
    title: "Żid Tokuly mal-Iskrin tad-Dar tiegħek!",
    perks: {
      fast: "Tappa waħda fuq l-ikona u jkun miftuħ",
      push: "Notifiki meta l-ħbieb tiegħek ikunu qed jagħmlu xi ħaġa",
      calm: "Jibqa' kalm fuq konnessjoni dgħajfa",
    },
    install: "Installa",
    howTo: "Urini kif inżidu",
    hints: {
      menu: "Agħżel “Installa l-app” jew “Żid mal-Iskrin tad-Dar” mill-menu tal-browser tiegħek.",
      macDock: "Fil-bar tal-menu ta' Safari, agħżel File → “Żid mad-Dock”.",
      none: "Dan il-browser ma jistax jinstalla apps. Ipprova Safari fuq iPhone, jew Chrome fuq Android u kompjuters.",
    },
    installedToast: "Miżjud mal-Iskrin tad-Dar! 🎉",
  },

  guide: {
    title: "Kif iżżid Tokuly mal-Iskrin tad-Dar tiegħek",
    lead: "Tliet passi u Tokuly jaħdem bħal app!",
    inApp: {
      title: "L-ewwel, iftħu f'Safari",
      body: "Ma jistax jiġi miżjud minn ġewwa din l-app. Agħżel “Iftaħ f'Safari” mill-menu, jew ikkopja l-link u waħħalha f'Safari.",
      copy: "Ikkopja l-link",
      copied: "Ikkupjat! Waħħalha f'Safari",
      copyFailed: "Ma stajtx nikkopja… agħfas u żomm l-indirizz biex tikkopjah",
    },
    steps: {
      share: {
        title: "Agħfas il-buttuna Share",
        safari: "Hija fil-bar ta' Safari. Jekk ma tarahiex, fittex ġewwa “…”.",
        browser: "Hija ħdejn il-bar tal-indirizz.",
      },
      add: { title: "Agħżel “Żid mal-Iskrin tad-Dar”", body: "Skrollja 'l isfel biex issibha." },
      confirm: { title: "Agħfas “Żid” fin-naħa ta' fuq tal-lemin", body: "U Tokuly ikun fuq l-Iskrin tad-Dar tiegħek!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Ikkopja",
      addToHome: "Żid mal-Iskrin tad-Dar",
      bookmark: "Żid Bookmark",
      cancel: "Ikkanċella",
      add: "Żid",
    },
    done: "Fhimt!",
  },

  status: {
    title: "Bħalissa",
    install: {
      label: "Installat",
      yes: "Iva",
      no: "Għadu le",
      yesHint: "Qed tħares lejn l-app installata.",
      noHint: "Qed tħares lejn Tokuly f'browser.",
    },
    push: {
      label: "Push notifications",
      on: "Mixgħula",
      off: "Mitfija",
      blocked: "Imblukkati",
      unsupported: "Mhux appoġġjati",
      onHint: "Dan l-apparat jirċievi n-notifiki tiegħek anke meta Tokuly ikun magħluq.",
      offHint: "Ixgħelhom biex tisma' mill-ħbieb tiegħek minnufih.",
      blockedHint: "Is-settings tal-browser tiegħek jimblukkaw in-notifiki għal dan is-sit.",
      unsupportedHint: "Dan il-browser ma jappoġġjax push notifications.",
      needsInstallHint:
        "Fuq iPhone u iPad, in-notifiki jaħdmu ladarba Tokuly ikun fuq l-Iskrin tad-Dar tiegħek.",
      open: "Iftaħ is-settings tan-notifiki",
    },
    offline: {
      label: "Lest għall-offline",
      ready: "Lest",
      preparing: "Qed jipprepara",
      unsupported: "Mhux appoġġjat",
      readyHint:
        "Jekk titlef il-konnessjoni, skrin ta' stennija jieħu f'idejh, imbagħad jerġgħek lura waħdu.",
      preparingHint: "Kważi lest.",
      unsupportedHint: "Mingħajr konnessjoni, dan il-browser juri l-paġna tal-iżball tiegħu stess.",
    },
    version: {
      label: "Verżjoni",
      latest: "Aġġornata",
      update: "Aġġornament lest",
      latestHint: "Int fuq l-aktar Tokuly ġdid.",
      updateHint: "Hemm verżjoni ġdida. L-aġġornament jerġa' jtella' dan l-iskrin.",
      check: "Iċċekkja",
      apply: "Aġġorna",
      upToDate: "Int fuq l-aktar verżjoni ġdida!",
    },
  },

  storage: {
    title: "Ħażna",
    lead: "Kemm Tokuly iżomm fuq dan l-apparat.",
    used: "użat",
    of: "mill-{{quota}} li jista' juża",
    meter: "Ħażna użata",
    unknown: "Dan il-browser ma jgħidx kemm qed jintuża.",
    files: "Fajls issejvjati biex jinfetħu aktar malajr: {{count}}",
    clear: "Ħassar id-dejta offline",
    clearTitle: "Tħassar id-dejta offline?",
    clearBody:
      "Dan ineħħi l-fajls issejvjati biex jinfetħu aktar malajr u jeħles spazju. Il-kont u l-messaġġi tiegħek jibqgħu. Biss il-bidu li jmiss jista' jieħu ftit aktar.",
    clearConfirm: "Ħassar",
    cleared: "Id-dejta offline tħassret!",
    clearFailed: "Ma rnexxiex… erġa' pprova",
  },

  update: {
    toast: "Hemm verżjoni ġdida!",
    reload: "Aġġorna",
    later: "Aktar tard",
  },

  offline: {
    label: "Int offline",
  },
} as const;