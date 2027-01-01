export default {
  title: "Utere ut app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Utere ut app", hint: "Scrinium domus, offline, repositorium" },

  banner: {
    label: "Adde ad scrinium domus",
    title: "Adde ad scrinium domus tuum!",
    body: "Aperitur uno tactu, cum nuntiis",
    inAppBody: "Aperi id in Safari ut addas",
    install: "Adde",
    howTo: "Quomodo",
    dismiss: "Postea",
  },

  install: {
    installedTitle: "App uteris!",
    installedBody: "Aperi id ex icone in scrinio domus tuo quandocumque vis.",
    justInstalledTitle: "Additum ad scrinium domus tuum!",
    justInstalledBody: "Abhinc, aperi Tokuly ex icone eius in scrinio domus tuo.",
    title: "Adde Tokuly ad scrinium domus tuum!",
    perks: {
      fast: "Unus tactus in icone et apertum est",
      push: "Nuntii cum amici tui aliquid agunt",
      calm: "Manet tranquillum in conexione debili",
    },
    install: "Installa",
    howTo: "Ostende mihi quomodo addere",
    hints: {
      menu: "Elige “Installa app” aut “Adde ad scrinium domus” ex menu navigatoris tui.",
      macDock: "In barra menu Safari, elige File → “Adde ad Dock”.",
      none: "Hic navigator apps installare non potest. Tempta Safari in iPhone, aut Chrome in Android et computatris.",
    },
    installedToast: "Additum ad scrinium domus tuum! 🎉",
  },

  guide: {
    title: "Addens Tokuly ad scrinium domus tuum",
    lead: "Tres gradus et Tokuly ut app operatur!",
    inApp: {
      title: "Primum, aperi id in Safari",
      body: "Addi non potest ex intra hanc app. Elige “Aperi in Safari” ex menu, aut copia nexum et infige in Safari.",
      copy: "Copia nexum",
      copied: "Copiatum! Infige id in Safari",
      copyFailed: "Non potuit copiare… tene diu inscriptionem ut copies",
    },
    steps: {
      share: {
        title: "Tange butonem Divide",
        safari: "Est in barra Safari. Si id videre non potes, quaere intra “…”.",
        browser: "Est iuxta barram inscriptionis.",
      },
      add: { title: "Elige “Adde ad scrinium domus”", body: "Volue deorsum ut id invenias." },
      confirm: { title: "Tange “Adde” in summo dextro", body: "Et Tokuly in scrinio domus tuo est!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Copia",
      addToHome: "Adde ad scrinium domus",
      bookmark: "Adde signum",
      cancel: "Abroga",
      add: "Adde",
    },
    done: "Intellexi!",
  },

  status: {
    title: "Nunc",
    install: {
      label: "Installatum",
      yes: "Ita",
      no: "Nondum",
      yesHint: "App installatam spectas.",
      noHint: "Tokuly in navigatore spectas.",
    },
    push: {
      label: "Nuntii push",
      on: "On",
      off: "Off",
      blocked: "Obstructum",
      unsupported: "Non sustentum",
      onHint: "Hoc instrumentum nuntios tuos accipit etiam cum Tokuly clausum est.",
      offHint: "Accende eos ut ab amicis tuis statim audias.",
      blockedHint: "Optiones navigatoris tui nuntios pro hoc situ obstruunt.",
      unsupportedHint: "Hic navigator nuntios push non sustinet.",
      needsInstallHint:
        "In iPhone et iPad, nuntii operantur cum Tokuly in scrinio domus tuo est.",
      open: "Aperi optiones nuntiorum",
    },
    offline: {
      label: "Paratum offline",
      ready: "Paratum",
      preparing: "Paratur",
      unsupported: "Non sustentum",
      readyHint:
        "Perde conexionem et scrinium expectationis capit, deinde te per se reducit.",
      preparingHint: "Paene paratum.",
      unsupportedHint: "Sine conexione, hic navigator suam paginam erroris ostendit.",
    },
    version: {
      label: "Versio",
      latest: "Renovatum",
      update: "Renovatio parata",
      latestHint: "In novissimo Tokuly es.",
      updateHint: "Est nova versio. Renovare hoc scrinium reonerat.",
      check: "Inspice",
      apply: "Renova",
      upToDate: "In novissima versione es!",
    },
  },

  storage: {
    title: "Repositorium",
    lead: "Quantum Tokuly in hoc instrumento tenet.",
    used: "in usu",
    of: "ex {{quota}} quod uti potest",
    meter: "Repositorium in usu",
    unknown: "Hic navigator non dicit quantum in usu est.",
    files: "Fasciculi servati ut citius aperiantur: {{count}}",
    clear: "Purge data offline",
    clearTitle: "Purgare data offline?",
    clearBody:
      "Hoc removet fasciculos servatos ut citius aperiantur et spatium liberat. Contum tuum et nuntii manent. Solum proximum initium paulo longius capere potest.",
    clearConfirm: "Purge",
    cleared: "Data offline purgata!",
    clearFailed: "Id non operatum est… iterum tempta",
  },

  update: {
    toast: "Est nova versio!",
    reload: "Renova",
    later: "Postea",
  },

  offline: {
    label: "Es offline",
  },
} as const;
