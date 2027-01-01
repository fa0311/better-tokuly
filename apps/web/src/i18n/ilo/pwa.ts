export default {
  title: "Usaren a kas app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Usaren a kas app", hint: "Home Screen, offline, panagitago" },

  banner: {
    label: "Inayon iti Home Screen",
    title: "Inayon iti Home Screenmo!",
    body: "Lukatan iti maysa a pindut, addaan kadagiti pakaammo",
    inAppBody: "Lukatan iti Safari tapno mainayon",
    install: "Inayon",
    howTo: "Kasano",
    dismiss: "Kalpasan",
  },

  install: {
    installedTitle: "Usarenmo ti app!",
    installedBody: "Lukatanmo manipud iti icon iti Home Screenmo no kaano man a kayatmo.",
    justInstalledTitle: "Na-inayon iti Home Screenmo!",
    justInstalledBody: "Manipud ita, lukatan ti Tokuly manipud iti iconna iti Home Screenmo.",
    title: "Inayon ti Tokuly iti Home Screenmo!",
    perks: {
      fast: "Maysa laeng a pindut iti icon ket lukaten",
      push: "Dagiti pakaammo no adda ar-aramiden dagiti gagayyemmo",
      calm: "Agkedkedeng ti panagna iti bakbak a koneksion",
    },
    install: "I-install",
    howTo: "Ipakita no kasano a mainayon",
    hints: {
      menu: "Pilii ti “I-install ti app” wenno “Inayon iti Home screen” iti menu ti browser mo.",
      macDock: "Iti menu bar ti Safari, piliy ti File → “Inayon iti Dock”.",
      none: "Saan a ma-install daytoy a browser iti app. Padasen ti Safari iti iPhone, wenno Chrome iti Android ken dagiti computer.",
    },
    installedToast: "Na-inayon iti Home Screenmo! 🎉",
  },

  guide: {
    title: "Panaginayon ti Tokuly iti Home Screenmo",
    lead: "Tallo a langa ket agtrabaho ti Tokuly a kas app!",
    inApp: {
      title: "Umuna, lukatan iti Safari",
      body: "Saan a mabalin a mainayon manipud iti uneg ti app. Piliy ti “Lukatan iti Safari” iti menu, wenno kopiaen ti link ket ipaste iti Safari.",
      copy: "Kopiaen ti link",
      copied: "Nakopia! I-paste iti Safari",
      copyFailed: "Saan a nakopia… pinduton ken hoiden ti adres tapno kopiaen",
    },
    steps: {
      share: {
        title: "Pinduton ti buton ti Ibingay",
        safari: "Adda iti bar ti Safari. No saanmo a makita, kitaen iti uneg ti “…”.",
        browser: "Adda iti abay ti adres bar.",
      },
      add: { title: "Pilii ti “Inayon iti Home Screen”", body: "I-scroll ti baba tapno masarakan." },
      confirm: { title: "Pinduton ti “Inayon” iti ngato a kanan", body: "Ket addaen ti Tokuly iti Home Screenmo!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopiaen",
      addToHome: "Inayon iti Home Screen",
      bookmark: "Manginayon ti Bookmark",
      cancel: "Kanselaren",
      add: "Inayon",
    },
    done: "Naawatan!",
  },

  status: {
    title: "Iti agdama",
    install: {
      label: "Na-install",
      yes: "Wen",
      no: "Saan pay",
      yesHint: "Kitaenmo ti na-install a app.",
      noHint: "Kitaenmo ti Tokuly iti browser.",
    },
    push: {
      label: "Dagiti push a pakaammo",
      on: "On",
      off: "Off",
      blocked: "Na-block",
      unsupported: "Saan a masuportaran",
      onHint: "Makadawat daytoy a device kadagiti pakaammo mo uray no naserrado ti Tokuly.",
      offHint: "I-on ida tapno dagus a makadengdag kadagiti gagayyemmo.",
      blockedHint: "Dagiti setting ti browser mo ti mang-block kadagiti pakaammo para iti daytoy a site.",
      unsupportedHint: "Saan a masuportaran daytoy a browser dagiti push a pakaammo.",
      needsInstallHint:
        "Iti iPhone ken iPad, agtrabaho dagiti pakaammo no nainayon ti Tokuly iti Home Screenmo.",
      open: "Lukatan dagiti setting ti pakaammo",
    },
    offline: {
      label: "Handa iti offline",
      ready: "Handa",
      preparing: "Aghanda",
      unsupported: "Saan a masuportaran",
      readyHint:
        "No mawawala ti koneksionmo, maysa a panid ti panaguray ti masangpet, ket iyakar ka manen iti bukodna.",
      preparingHint: "Agtignay a handa.",
      unsupportedHint: "No awan ti koneksion, daytoy a browser ket ipakitana ti bukod a panid ti error.",
    },
    version: {
      label: "Bersyon",
      latest: "Napabaroan",
      update: "Handa ti panag-update",
      latestHint: "Ti kabaroan a Tokuly ti usarenmo.",
      updateHint: "Adda ti baro a bersyon. Ti panag-update ket ikarga manen daytoy a panid.",
      check: "Kitaen",
      apply: "I-update",
      upToDate: "Ti kabaroan a bersyon ti usarenmo!",
    },
  },

  storage: {
    title: "Panagitago",
    lead: "No INTO a datos ti itatago ti Tokuly ditoy a device.",
    used: "maaramat",
    of: "iti {{quota}} a mabalinna a usaren",
    meter: "Panagitago a maaramat",
    unknown: "Saan a ibaga daytoy a browser no INTO a maaramat.",
    files: "Dagiti file a naitago tapno madagmael a malukat: {{count}}",
    clear: "Ikkaten dagiti offline a datos",
    clearTitle: "Ikkaten dagiti offline a datos?",
    clearBody:
      "Daytoy ket ikkatna dagiti file a naitago tapno madagmael a malukat ket ipawayna ti espasio. Agbati ti accountmo ken dagiti mensahe. Ti sumaruno a panagrugi laeng ti mabalin a bassit a nabayag.",
    clearConfirm: "Ikkaten",
    cleared: "Naikkat dagiti offline a datos!",
    clearFailed: "Saan a nagna dayta… padasen manen",
  },

  update: {
    toast: "Adda ti baro a bersyon!",
    reload: "I-update",
    later: "Kalpasan",
  },

  offline: {
    label: "Offline ka",
  },
} as const;
