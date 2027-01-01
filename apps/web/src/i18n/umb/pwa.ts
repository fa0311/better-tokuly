export default {
  title: "Ulinga kociappi",
  // The row in the settings list that leads here.
  settingsRow: { title: "Ulinga kociappi", hint: "Eminyo, kowili, okusungila" },

  banner: {
    label: "Wekelapo kuminyo",
    title: "Wekelapo kuminyo yove!",
    body: "U hambula la kutala kumosi, la ovimanyisilo",
    inAppBody: "U hambule mu Safari o u wekelapo",
    install: "Wekelapo",
    howTo: "Ndi",
    dismiss: "Kuya",
  },

  install: {
    installedTitle: "U ula ociappi!",
    installedBody: "U hambule kocisika ca kuminyo yove oku u wenda.",
    justInstalledTitle: "Yavekelwa kuminyo yove!",
    justInstalledBody: "Koku uya, u hambule Tokuly kocisika ca kuminyo yove.",
    title: "Wekelapo Tokuly kuminyo yove!",
    perks: {
      fast: "Kutala kumosi kocisika, nu ci hambuka",
      push: "Ovimanyisilo ovakwenda vove va linga eci",
      calm: "Ci kala ciosile kovondu valema",
    },
    install: "Veka",
    howTo: "Ndisapo ndi u wekelapo",
    hints: {
      menu: 'Hana “Veka app” pamwe “Wekelapo kuminyo” mu menu ya browser.',
      macDock: "Mu menu ya Safari, hana File → “Wekelapo ku Dock”.",
      none: "Browser waka ka u vekapo oviappi. Tanga Safari k iPhone, pamwe Chrome k Android la komputador.",
    },
    installedToast: "Yavekelwa kuminyo yove! 🎉",
  },

  guide: {
    title: "Oku wekelapo Tokuly kuminyo yove",
    lead: "Ovilinga vitatu, nu Tokuly u linga ngociappi!",
    inApp: {
      title: "Tanga, u hambule mu Safari",
      body: "Ka ci wekelwapo mu app lika. Hana “Hambula mu Safari” mu menu, pamwe kopula elilonge nu u li veka mu Safari.",
      copy: "Kopula elilonge",
      copied: "Yakopulwa! U veka mu Safari",
      copyFailed: "Ka ci kopulwapo… kwata elilonge oku li kopula",
    },
    steps: {
      share: {
        title: "Ku tala bunja yoku sanga",
        safari: "Ci kala mu Safari. Nga ku ci mono, sango mu “…”.",
        browser: "Ci kala kufi la elilonge.",
      },
      add: { title: "Hana “Wekelapo kuminyo”", body: "Tunda kuholapo o u ci sanga." },
      confirm: { title: "Ku tala “Wekelapo” kulupu kueshela", body: "Nu Tokuly ci kala kuminyo yove!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopula",
      addToHome: "Wekelapo kuminyo",
      bookmark: "Wekelapo ovibuku",
      cancel: "Kansa",
      add: "Wekelapo",
    },
    done: "Ndi!",
  },

  status: {
    title: "Olone",
    install: {
      label: "Yavekwa",
      yes: "Ee",
      no: "Ka poko",
      yesHint: "U tala ociappi ci yavekwa.",
      noHint: "U tala Tokuly mu browser.",
    },
    push: {
      label: "Ovimanyisilo",
      on: "Ci kala",
      off: "Ka ci kala",
      blocked: "Yatendelekwa",
      unsupported: "Ka ci kala",
      onHint: "Eci ciyaya ci tambula ovimanyisilo vove hamba Tokuly u katwa.",
      offHint: "U vi katula o umbukisa ovakwenda vove olone.",
      blockedHint: "Ovilinga via browser vove vi tendeleka ovimanyisilo vaysau lika.",
      unsupportedHint: "Browser waka ka u kambapo ovimanyisilo.",
      needsInstallHint:
        "K iPhone la iPad, ovimanyisilo vi linga osimba Tokuly yavekelwa kuminyo.",
      open: "Hambula ovilinga vio vimanyisilo",
    },
    offline: {
      label: "Yiwile kowili",
      ready: "Yiwile",
      preparing: "Ku wiya",
      unsupported: "Ka ci kala",
      readyHint:
        "Nga u lisa ocikayi, ocimhungwa ci ku kwata, nu ci ku hwelisa cimwe.",
      preparingHint: "Ci mungwa kake.",
      unsupportedHint: "Wanga ocikayi, browser waka u tala ekuliki lyaye.",
    },
    version: {
      label: "Vezau",
      latest: "Yipya",
      update: "Yiwile oku lungisa",
      latestHint: "U ula Tokuly wa nipya.",
      updateHint: "Kuli vezau yipya. Oku lungisa ku tula eli linga napo.",
      check: "Tala",
      apply: "Lungisa",
      upToDate: "U ula vezau ya nipya!",
    },
  },

  storage: {
    title: "Okusungila",
    lead: "Ukalahi Tokuly u sungila keci ciyaya.",
    used: "mu kusungwa",
    of: "wa {{quota}} u tonde oku veka",
    meter: "Okusungila ku kusungwa",
    unknown: "Browser waka ka u popapo ukalahi wa sungwa.",
    files: "Ovilivu via sungilwa oku hambula cito: {{count}}",
    clear: "Cima ovilembo vio wili",
    clearTitle: "Cima ovilembo vio wili?",
    clearBody:
      "Eci ci cima ovilivu via sungilwa oku hambula cito, nu ci yelisa onjanja. Akounto yove la ovitumwa vi kala. Oku hambula kukwavo kuci kala kulepa kake.",
    clearConfirm: "Cima",
    cleared: "Ovilembo vio wili viacima!",
    clearFailed: "Eci ka ci lilepo… tanga napo",
  },

  update: {
    toast: "Kuli vezau yipya!",
    reload: "Lungisa",
    later: "Kuya",
  },

  offline: {
    label: "U li kowili",
  },
} as const;
