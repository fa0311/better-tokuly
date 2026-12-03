export default {
  title: "Remi fasi app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Remi fasi app", hint: "Solfa Miredo, lasi midosol, resoldo" },

  banner: {
    label: "Mila do Solfa Miredo",
    title: "Mila do Solfa Miredo fado!",
    body: "Solfado do fasi fami, do soldo",
    inAppBody: "Solfado do Safari fado mila",
    install: "Mila",
    howTo: "Dofa",
    dismiss: "Lasi",
  },

  install: {
    installedTitle: "Dore remi app!",
    installedBody: "Solfado do mirefa do Solfa Miredo fado dofa dore solfami.",
    justInstalledTitle: "Mila do Solfa Miredo fado!",
    justInstalledBody: "Doremi, solfado Tokuly do mirefa doremi do Solfa Miredo fado.",
    title: "Mila Tokuly do Solfa Miredo fado!",
    perks: {
      fast: "Fasi fami do mirefa fado solfado",
      push: "Soldo dofa famisol fado doremi",
      calm: "Remi solfa do midosol lasi solfa",
    },
    install: "Mila",
    howTo: "Miredo dofa mila",
    hints: {
      menu: "Remi “Mila app” lasi “Mila do Solfa Miredo” do resolfa miredo.",
      macDock: "Do resolfa Safari, remi File → “Mila do Dock”.",
      none: "Miredo doremi lasi fami mila app. Solmi Safari do iPhone, lasi Chrome do Android fado miredo.",
    },
    installedToast: "Mila do Solfa Miredo fado! 🎉",
  },

  guide: {
    title: "Mila Tokuly do Solfa Miredo fado",
    lead: "Mi-sol fasi fado Tokuly fado fasi app!",
    inApp: {
      title: "Fasi, solfado do Safari",
      body: "Lasi fami mila dofa app doremi. Remi “Solfado do Safari” do resolfa, lasi midosol famire fado mila do Safari.",
      copy: "Midosol famire",
      copied: "Midosoldo! Mila do Safari",
      copyFailed: "Lasi midosol… remi fado midosol resolmi fado midosol",
    },
    steps: {
      share: {
        title: "Fami midofa Famire",
        safari: "Dofa resolfa Safari. Dofa dore lasi miredo, mire dofa “…”.",
        browser: "Dofa resolmi midorefa.",
      },
      add: { title: "Remi “Mila do Solfa Miredo”", body: "Solla lasi fado miredo." },
      confirm: { title: "Fami “Mila” do solfa fasi", body: "Fado Tokuly do Solfa Miredo fado!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Midosol",
      addToHome: "Mila do Solfa Miredo",
      bookmark: "Mila Resoldo",
      cancel: "Dosol",
      add: "Mila",
    },
    done: "Soldo!",
  },

  status: {
    title: "Doremi",
    install: {
      label: "Mila",
      yes: "Solfa",
      no: "Lasi doremi",
      yesHint: "Dore miredo app mila.",
      noHint: "Dore miredo Tokuly do miredo.",
    },
    push: {
      label: "Soldo fami",
      on: "Solfado",
      off: "Dosolla",
      blocked: "Dosolla",
      unsupported: "Lasi remi",
      onHint: "Resolmi doremi remi soldo fado dofa Tokuly dosolla.",
      offHint: "Solfado fado soldo do famisol fado doremi.",
      blockedHint: "Resolfa miredo fado dosolla soldo do resolmi doremi.",
      unsupportedHint: "Miredo doremi lasi remi soldo fami.",
      needsInstallHint:
        "Do iPhone fado iPad, soldo fado dofa Tokuly do Solfa Miredo fado.",
      open: "Solfado resolfa soldo",
    },
    offline: {
      label: "Remifa lasi midosol",
      ready: "Remifa",
      preparing: "Remifa fado",
      unsupported: "Lasi remi",
      readyHint:
        "Solla midosol fado miredo remifa fado, fasi fasolre do doremi.",
      preparingHint: "Fasi remifa.",
      unsupportedHint: "Lasi midosol, miredo doremi miredo soldo lasi fado.",
    },
    version: {
      label: "Fasi",
      latest: "Fasi fado",
      update: "Fasolre remifa",
      latestHint: "Dore do Tokuly fasi fasi.",
      updateHint: "Fasi fasi remifa. Fasolre fami fasolre miredo doremi.",
      check: "Mire",
      apply: "Fasolre",
      upToDate: "Dore do fasi fasi fasi!",
    },
  },

  storage: {
    title: "Resoldo",
    lead: "Dofa Tokuly remi do resolmi doremi.",
    used: "remi",
    of: "do {{quota}} fami remi",
    meter: "Resoldo remi",
    unknown: "Miredo doremi lasi soldo dofa remi.",
    files: "Famisolfa resoldo fado solfado fasi: {{count}}",
    clear: "Solla soldo lasi midosol",
    clearTitle: "Solla soldo lasi midosol?",
    clearBody:
      "Doremi solla famisolfa resoldo fado solfado fasi fado solfa resolmi. Midore fado solmifa remifa. Sola fado fasi fami remifa fasi lasi.",
    clearConfirm: "Solla",
    cleared: "Soldo lasi midosol sollado!",
    clearFailed: "Doremi lasi fado… fami lasi",
  },

  update: {
    toast: "Fasi fasi remifa!",
    reload: "Fasolre",
    later: "Lasi",
  },

  offline: {
    label: "Dore lasi midosol",
  },
} as const;
