export default {
  title: "Tumia kama programu",
  // The row in the settings list that leads here.
  settingsRow: { title: "Tumia kama programu", hint: "Skrini ya Nyumbani, nje ya mtandao, hifadhi" },

  banner: {
    label: "Ongeza kwenye Skrini ya Nyumbani",
    title: "Ongeza kwenye Skrini yako ya Nyumbani!",
    body: "Inafunguka kwa mguso mmoja, pamoja na arifa",
    inAppBody: "Ifungue kwenye Safari ili kuiongeza",
    install: "Ongeza",
    howTo: "Jinsi",
    dismiss: "Baadaye",
  },

  install: {
    installedTitle: "Unatumia programu!",
    installedBody: "Ifungue kutoka kwenye aikoni kwenye Skrini yako ya Nyumbani wakati wowote upendao.",
    justInstalledTitle: "Imeongezwa kwenye Skrini yako ya Nyumbani!",
    justInstalledBody: "Kuanzia sasa, fungua Tokuly kutoka kwenye aikoni yake kwenye Skrini yako ya Nyumbani.",
    title: "Ongeza Tokuly kwenye Skrini yako ya Nyumbani!",
    perks: {
      fast: "Mguso mmoja kwenye aikoni na inafunguka",
      push: "Arifa marafiki wako wanapofanya jambo",
      calm: "Hudumu vizuri hata kwenye mtandao dhaifu",
    },
    install: "Sakinisha",
    howTo: "Nionyeshe jinsi ya kuiongeza",
    hints: {
      menu: "Chagua “Sakinisha programu” au “Ongeza kwenye Skrini ya Nyumbani” kutoka kwenye menyu ya kivinjari chako.",
      macDock: "Kwenye upau wa menyu wa Safari, chagua Faili → “Ongeza kwenye Dock”.",
      none: "Kivinjari hiki hakiwezi kusakinisha programu. Jaribu Safari kwenye iPhone, au Chrome kwenye Android na kompyuta.",
    },
    installedToast: "Imeongezwa kwenye Skrini yako ya Nyumbani! 🎉",
  },

  guide: {
    title: "Kuongeza Tokuly kwenye Skrini yako ya Nyumbani",
    lead: "Hatua tatu na Tokuly inafanya kazi kama programu!",
    inApp: {
      title: "Kwanza, ifungue kwenye Safari",
      body: "Haiwezi kuongezwa kutoka ndani ya programu hii. Chagua “Fungua kwenye Safari” kutoka menyu, au nakili kiungo na ukibandike kwenye Safari.",
      copy: "Nakili kiungo",
      copied: "Imenakiliwa! Ibandike kwenye Safari",
      copyFailed: "Imeshindikana kunakili… bonyeza kwa muda mrefu anwani ili kuinakili",
    },
    steps: {
      share: {
        title: "Gusa kitufe cha Shiriki",
        safari: "Kipo kwenye upau wa Safari. Usipokiona, angalia ndani ya “…”.",
        browser: "Kipo karibu na upau wa anwani.",
      },
      add: { title: "Chagua “Ongeza kwenye Skrini ya Nyumbani”", body: "Sogeza chini kukitafuta." },
      confirm: { title: "Gusa “Ongeza” kulia juu", body: "Na Tokuly iko kwenye Skrini yako ya Nyumbani!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Nakili",
      addToHome: "Ongeza kwenye Skrini ya Nyumbani",
      bookmark: "Ongeza Alamisho",
      cancel: "Ghairi",
      add: "Ongeza",
    },
    done: "Nimeelewa!",
  },

  status: {
    title: "Kwa sasa",
    install: {
      label: "Imesakinishwa",
      yes: "Ndiyo",
      no: "Bado",
      yesHint: "Unatazama programu iliyosakinishwa.",
      noHint: "Unatazama Tokuly kwenye kivinjari.",
    },
    push: {
      label: "Arifa za push",
      on: "Zimewashwa",
      off: "Zimezimwa",
      blocked: "Zimezuiwa",
      unsupported: "Haziungwi mkono",
      onHint: "Kifaa hiki kinapokea arifa zako hata Tokuly ikiwa imefungwa.",
      offHint: "Ziwashe ili usikie kutoka kwa marafiki wako mara moja.",
      blockedHint: "Mipangilio ya kivinjari chako inazuia arifa kwa tovuti hii.",
      unsupportedHint: "Kivinjari hiki hakiungi mkono arifa za push.",
      needsInstallHint:
        "Kwenye iPhone na iPad, arifa hufanya kazi mara Tokuly inapokuwa kwenye Skrini yako ya Nyumbani.",
      open: "Fungua mipangilio ya arifa",
    },
    offline: {
      label: "Tayari nje ya mtandao",
      ready: "Tayari",
      preparing: "Inajiandaa",
      unsupported: "Haziungwi mkono",
      readyHint:
        "Ukipoteza muunganisho, skrini ya kusubiri itachukua nafasi, kisha itakurudisha yenyewe.",
      preparingHint: "Karibu tayari.",
      unsupportedHint: "Bila muunganisho, kivinjari hiki kinaonyesha ukurasa wake wa hitilafu.",
    },
    version: {
      label: "Toleo",
      latest: "Imesasishwa",
      update: "Sasisho tayari",
      latestHint: "Unatumia Tokuly ya hivi karibuni.",
      updateHint: "Kuna toleo jipya. Kusasisha kutapakia upya skrini hii.",
      check: "Angalia",
      apply: "Sasisha",
      upToDate: "Unatumia toleo la hivi karibuni!",
    },
  },

  storage: {
    title: "Hifadhi",
    lead: "Tokuly inahifadhi kiasi gani kwenye kifaa hiki.",
    used: "inayotumika",
    of: "kati ya {{quota}} inayoweza kutumia",
    meter: "Hifadhi inayotumika",
    unknown: "Kivinjari hiki hakisemi kiasi kinachotumika.",
    files: "Faili zilizohifadhiwa ili kufunguka haraka: {{count}}",
    clear: "Futa data ya nje ya mtandao",
    clearTitle: "Futa data ya nje ya mtandao?",
    clearBody:
      "Hii inaondoa faili zilizohifadhiwa ili kufunguka haraka na kuachia nafasi. Akaunti yako na ujumbe vitabaki. Kuanza mara ya kwanza kunaweza kuchukua muda kidogo zaidi.",
    clearConfirm: "Futa",
    cleared: "Data ya nje ya mtandao imefutwa!",
    clearFailed: "Haikufanya kazi… jaribu tena",
  },

  update: {
    toast: "Kuna toleo jipya!",
    reload: "Sasisha",
    later: "Baadaye",
  },

  offline: {
    label: "Upo nje ya mtandao",
  },
} as const;
