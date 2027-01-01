export default {
  title: "jan rur yIlo'",
  // The row in the settings list that leads here.
  settingsRow: { title: "jan rur yIlo'", hint: "juH HaSta, rarHa', pol" },

  banner: {
    label: "juH HaStaDaq yIchel",
    title: "juH HaStalIjDaq yIchel!",
    body: "wa' 'uy'DI' poSmoH, QIn tlhej",
    inAppBody: "chelmeH SafariDaq yIpoSmoH",
    install: "yIchel",
    howTo: "chay'",
    dismiss: "pItlh",
  },

  install: {
    installedTitle: "jan Dalo'taH!",
    installedBody: "juH HaStalIj Deghvo' reH yIpoSmoH.",
    justInstalledTitle: "juH HaStalIjDaq chellu'!",
    justInstalledBody: "DaHvo' juH HaStalIj Tokuly Deghvo' yIpoSmoH.",
    title: "juH HaStalIjDaq Tokuly yIchel!",
    perks: {
      fast: "Degh wa' 'uy' 'ej poSmoH",
      push: "jupmey ta'DI' QIn DaHev",
      calm: "rar pujDaq je Qap",
    },
    install: "yIjom",
    howTo: "chelmeH chay' HI'agh",
    hints: {
      menu: "De'wI'lIj HIDjolevvo' \"jan yIjom\" pagh \"juH HaStaDaq yIchel\" yIwIv.",
      macDock: "Safari HIDjolevDaq, De' → \"DockDaq yIchel\" yIwIv.",
      none: "De'wI'vam jan jomlaHbe'. iPhoneDaq Safari yInID, pagh Android De'wI'Daq Chrome.",
    },
    installedToast: "juH HaStalIjDaq chellu'! 🎉",
  },

  guide: {
    title: "juH HaStalIjDaq Tokuly chel",
    lead: "wej mIw 'ej Tokuly jan rur Qap!",
    inApp: {
      title: "wa'DIch, SafariDaq yIpoSmoH",
      body: "janvamDaq chellaHbe'. HIDjolevvo' \"SafariDaq yIpoSmoH\" yIwIv, pagh Hev yIlao' 'ej SafariDaq yIlan.",
      copy: "Hev yIlao'",
      copied: "laolu'! SafariDaq yIlan",
      copyFailed: "lao'laHbe'… Daq SoQ yI'uch 'ej yIlao'",
    },
    steps: {
      share: {
        title: "ngeH leQ yI'uy",
        safari: "Safari retDaq 'oH. Daleghbe'chugh, \"…\"Daq yInej.",
        browser: "Daq SoQ retDaq 'oH.",
      },
      add: { title: "\"juH HaStaDaq yIchel\" yIwIv", body: "tu'meH bIngDaq yItlha." },
      confirm: { title: "nIH DungDaq \"yIchel\" yI'uy", body: "'ej Tokuly juH HaStalIjDaq tu'lu'!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "lao'",
      addToHome: "juH HaStaDaq yIchel",
      bookmark: "De' pol yIchel",
      cancel: "qIl",
      add: "chel",
    },
    done: "jIyaj!",
  },

  status: {
    title: "DaH",
    install: {
      label: "jomlu'",
      yes: "HIja'",
      no: "wej",
      yesHint: "jomlu'bogh jan DaleghtaH.",
      noHint: "De'wI'Daq Tokuly DaleghtaH.",
    },
    push: {
      label: "push QIn",
      on: "chu'",
      off: "Qotlh",
      blocked: "botlu'",
      unsupported: "Qapbe'",
      onHint: "Tokuly SoQmoHchugh je, janvam QIn Hev.",
      offHint: "jupmeyvo' DaH QIn DaHevmeH yIchu'.",
      blockedHint: "De'wI'lIj SeHlaw Daqvam QIn bot.",
      unsupportedHint: "De'wI'vam push QIn Qapbe'.",
      needsInstallHint:
        "iPhone iPad jeDaq, Tokuly juH HaStaDaq tu'lu'DI' QIn Qap.",
      open: "QIn SeHlaw yIpoSmoH",
    },
    offline: {
      label: "rarHa' SuH",
      ready: "SuH",
      preparing: "SuHtaH",
      unsupported: "Qapbe'",
      readyHint:
        "rar DachIlchugh, loS HaSta 'agh, vaj qang cheghmoH.",
      preparingHint: "tugh SuH.",
      unsupportedHint: "rar Hutlhchugh, De'wI'vam Qagh HaStaDaj 'agh.",
    },
    version: {
      label: "Segh",
      latest: "chu'qu'",
      update: "chu' SuH",
      latestHint: "Tokuly chu'qu' Dalo'taH.",
      updateHint: "Segh chu' tu'lu'. chu'choHmeH HaStavam lI'qa'lu'.",
      check: "yI'ol",
      apply: "yIchu'qa'",
      upToDate: "Segh chu'qu' Dalo'taH!",
    },
  },

  storage: {
    title: "pol",
    lead: "janvamDaq Tokuly nuq poltaH.",
    used: "lo'lu'",
    of: "{{quota}} lo'laHboghDaq",
    meter: "pol lo'lu'",
    unknown: "De'wI'vam lo'lu'bogh 'aghbe'.",
    files: "nom poSmoHmeH De' toDlu': {{count}}",
    clear: "rarHa' De' yIchImmoH",
    clearTitle: "rarHa' De' DachImmoH'a'?",
    clearBody:
      "nom poSmoHmeH De' teqlu' 'ej Daq chu'lu'. taHlIj QInlIj je ratlh. tagh veb neH nI'laH.",
    clearConfirm: "yIchImmoH",
    cleared: "rarHa' De' chImmoHlu'!",
    clearFailed: "Qapbe'… yInIDqa'",
  },

  update: {
    toast: "Segh chu' tu'lu'!",
    reload: "yIchu'qa'",
    later: "pItlh",
  },

  offline: {
    label: "bIrarHa'",
  },
} as const;
