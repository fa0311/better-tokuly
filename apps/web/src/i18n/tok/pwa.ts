export default {
  title: "o kepeken sama ilo",
  settingsRow: { title: "o kepeken sama ilo", hint: "lipu tomo, linja ala, poki awen" },

  banner: {
    label: "o pana tawa lipu tomo",
    title: "o pana tawa lipu tomo sina!",
    body: "open lon luka wan, lon poka sona sin",
    inAppBody: "o open lon Safari tawa pana",
    install: "o pana",
    howTo: "nasin",
    dismiss: "tenpo kama",
  },

  install: {
    installedTitle: "sina kepeken ilo ni!",
    installedBody: "o open e ona tan sitelen lon lipu tomo sina lon tenpo ale pi wile sina.",
    justInstalledTitle: "pana tawa lipu tomo sina!",
    justInstalledBody: "tenpo ni la, o open e Tokuly tan sitelen ona lon lipu tomo sina.",
    title: "o pana e Tokuly tawa lipu tomo sina!",
    perks: {
      fast: "luka wan lon sitelen la ona li open",
      push: "sona sin lon tenpo pi jan pona sina pali",
      calm: "ona li awen pona lon linja ike",
    },
    install: "o pana",
    howTo: "o pana e nasin pana",
    hints: {
      menu: "o pana e “Install app” anu “Add to Home screen” tan ilo pi ilo lukin sina.",
      macDock: "lon ilo sewi pi Safari, o pana e File → “Add to Dock”.",
      none: "ilo lukin ni li ken ala pana e ilo. o kepeken Safari lon iPhone, anu Chrome lon Android en ilo sona.",
    },
    installedToast: "pana tawa lipu tomo sina! 🎉",
  },

  guide: {
    title: "nasin pana Tokuly tawa lipu tomo sina",
    lead: "nasin tu wan la Tokuly li pali sama ilo!",
    inApp: {
      title: "nanpa wan, o open lon Safari",
      body: "sina ken ala pana tan insa pi ilo ni. o pana e “Open in Safari” tan ilo, anu o jo sama e linja o pana e ona lon Safari.",
      copy: "o jo sama e linja",
      copied: "jo sama! o pana lon Safari",
      copyFailed: "mi ken ala jo sama... o luka awen e nimi ma tawa jo sama",
    },
    steps: {
      share: {
        title: "o luka e nena pana",
        safari: "ona li lon ilo anpa pi Safari. sina lukin ala e ona la, o lukin lon insa “…”",
        browser: "ona li lon poka nimi ma.",
      },
      add: { title: "o pana e “Add to Home Screen”", body: "o tawa anpa tawa alasa e ona." },
      confirm: { title: "o luka e “Add” lon sewi poka teje", body: "Tokuly li lon lipu tomo sina!" },
    },
    art: {
      copy: "o jo sama",
      addToHome: "o pana tawa lipu tomo",
      bookmark: "o pana e lipu awen",
      cancel: "o ala",
      add: "o pana",
    },
    done: "sona!",
  },

  status: {
    title: "tenpo ni",
    install: {
      label: "pana",
      yes: "lon",
      no: "lon ala",
      yesHint: "sina lukin e ilo pi pana.",
      noHint: "sina lukin e Tokuly lon ilo lukin.",
    },
    push: {
      label: "sona sin tawa",
      on: "open",
      off: "pini",
      blocked: "pini tan lawa",
      unsupported: "ken ala",
      onHint: "ilo ni li kama jo e sona sin sina lon tenpo pi Tokuly pini kin.",
      offHint: "o open e ona tawa kute e jan pona sina tenpo ni.",
      blockedHint: "nasin pi ilo lukin sina li pini e sona sin tawa ma ni.",
      unsupportedHint: "ilo lukin ni li ken ala e sona sin tawa.",
      needsInstallHint:
        "lon iPhone en iPad, sona sin li pali lon tenpo pi Tokuly lon lipu tomo sina.",
      open: "o open e nasin sona sin",
    },
    offline: {
      label: "pona tawa linja ala",
      ready: "pona",
      preparing: "kama pona",
      unsupported: "ken ala",
      readyHint:
        "linja li weka la, sitelen awen li kama, li pana sin e sina lon tenpo pi kama sin.",
      preparingHint: "kama pona lili.",
      unsupportedHint: "linja ala la, ilo lukin ni li pana e sitelen pakala ona.",
    },
    version: {
      label: "nanpa sin",
      latest: "sin ale",
      update: "sin li pona",
      latestHint: "sina lon Tokuly sin ale.",
      updateHint: "nanpa sin li lon. sin li open sin e sitelen ni.",
      check: "o lukin",
      apply: "o sin",
      upToDate: "sina lon nanpa sin ale!",
    },
  },

  storage: {
    title: "poki awen",
    lead: "mute pi Tokuly awen lon ilo ni.",
    used: "lon kepeken",
    of: "tan {{quota}} pi ken kepeken",
    meter: "poki awen lon kepeken",
    unknown: "ilo lukin ni li toki ala e mute pi kepeken.",
    files: "lipu awen tawa open wawa: {{count}}",
    clear: "o weka e sona pi linja ala",
    clearTitle: "o weka e sona pi linja ala anu seme?",
    clearBody:
      "ni li weka e lipu awen tawa open wawa li pana e ma. sijelo sina en toki sina li awen. open kama taso li ken wawa lili.",
    clearConfirm: "o weka",
    cleared: "sona pi linja ala li weka!",
    clearFailed: "ni li pali ala... o sin",
  },

  update: {
    toast: "nanpa sin li lon!",
    reload: "o sin",
    later: "tenpo kama",
  },

  offline: {
    label: "sina lon linja ala",
  },
} as const;
