export default {
  title: "Nota sem app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Nota sem app", hint: "Heimaskjár, án nettengingar, geymsla" },

  banner: {
    label: "Bæta á heimaskjá",
    title: "Bættu á heimaskjáinn þinn!",
    body: "Opnast með einu smelli, með tilkynningum",
    inAppBody: "Opnaðu það í Safari til að bæta því við",
    install: "Bæta við",
    howTo: "Hvernig",
    dismiss: "Seinna",
  },

  install: {
    installedTitle: "Þú ert að nota appið!",
    installedBody: "Opnaðu það af tákninu á heimaskjánum þínum hvenær sem þú vilt.",
    justInstalledTitle: "Bætt á heimaskjáinn þinn!",
    justInstalledBody: "Héðan í frá skaltu opna Tokuly af tákninu á heimaskjánum þínum.",
    title: "Bættu Tokuly á heimaskjáinn þinn!",
    perks: {
      fast: "Eitt smell á táknið og það er opið",
      push: "Tilkynningar þegar vinir þínir eru að gera eitthvað",
      calm: "Heldur ró sinni á lélegri tengingu",
    },
    install: "Setja upp",
    howTo: "Sýndu mér hvernig á að bæta því við",
    hints: {
      menu: "Veldu „Setja upp app“ eða „Bæta á heimaskjá“ úr valmynd vafrans.",
      macDock: "Í valmyndastiku Safari skaltu velja File → „Add to Dock“.",
      none: "Þessi vafri getur ekki sett upp öpp. Prófaðu Safari á iPhone, eða Chrome á Android og tölvum.",
    },
    installedToast: "Bætt á heimaskjáinn þinn! 🎉",
  },

  guide: {
    title: "Að bæta Tokuly á heimaskjáinn þinn",
    lead: "Þrjú skref og Tokuly virkar eins og app!",
    inApp: {
      title: "Fyrst skaltu opna það í Safari",
      body: "Ekki er hægt að bæta því við innan úr þessu appi. Veldu „Opna í Safari“ úr valmyndinni, eða afritaðu tengilinn og límdu hann í Safari.",
      copy: "Afrita tengil",
      copied: "Afritað! Límdu það í Safari",
      copyFailed: "Gat ekki afritað… haltu inni á vistfanginu til að afrita það",
    },
    steps: {
      share: {
        title: "Ýttu á Deila-hnappinn",
        safari: "Hann er í stiku Safari. Ef þú sérð hann ekki skaltu leita inni í „…“.",
        browser: "Hann er við hliðina á veffangastikunni.",
      },
      add: { title: "Veldu „Bæta á heimaskjá“", body: "Skrunaðu niður til að finna það." },
      confirm: { title: "Ýttu á „Bæta við“ efst til hægri", body: "Og Tokuly er á heimaskjánum þínum!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Afrita",
      addToHome: "Bæta á heimaskjá",
      bookmark: "Bæta við bókamerki",
      cancel: "Hætta við",
      add: "Bæta við",
    },
    done: "Skilið!",
  },

  status: {
    title: "Núna",
    install: {
      label: "Uppsett",
      yes: "Já",
      no: "Ekki ennþá",
      yesHint: "Þú ert að horfa á uppsetta appið.",
      noHint: "Þú ert að horfa á Tokuly í vafra.",
    },
    push: {
      label: "Ýtitilkynningar",
      on: "Kveikt",
      off: "Slökkt",
      blocked: "Lokað",
      unsupported: "Ekki stutt",
      onHint: "Þetta tæki fær tilkynningar þínar jafnvel þegar Tokuly er lokað.",
      offHint: "Kveiktu á þeim til að heyra strax frá vinum þínum.",
      blockedHint: "Stillingar vafrans loka á tilkynningar fyrir þessa síðu.",
      unsupportedHint: "Þessi vafri styður ekki ýtitilkynningar.",
      needsInstallHint:
        "Á iPhone og iPad virka tilkynningar þegar Tokuly er á heimaskjánum þínum.",
      open: "Opna tilkynningastillingar",
    },
    offline: {
      label: "Tilbúið án nettengingar",
      ready: "Tilbúið",
      preparing: "Undirbýr",
      unsupported: "Ekki stutt",
      readyHint:
        "Missirðu tengingu tekur biðskjár yfir og kemur þér sjálfkrafa til baka.",
      preparingHint: "Næstum tilbúið.",
      unsupportedHint: "Án tengingar sýnir þessi vafri sína eigin villusíðu.",
    },
    version: {
      label: "Útgáfa",
      latest: "Uppfært",
      update: "Uppfærsla tilbúin",
      latestHint: "Þú ert á nýjasta Tokuly.",
      updateHint: "Það er ný útgáfa. Uppfærsla endurhleður þessum skjá.",
      check: "Athuga",
      apply: "Uppfæra",
      upToDate: "Þú ert á nýjustu útgáfunni!",
    },
  },

  storage: {
    title: "Geymsla",
    lead: "Hversu mikið Tokuly geymir á þessu tæki.",
    used: "í notkun",
    of: "af {{quota}} sem það má nota",
    meter: "Geymsla í notkun",
    unknown: "Þessi vafri segir ekki hversu mikið er í notkun.",
    files: "Skrár vistaðar til að opna hraðar: {{count}}",
    clear: "Hreinsa ónettengd gögn",
    clearTitle: "Hreinsa ónettengd gögn?",
    clearBody:
      "Þetta fjarlægir skrár sem vistaðar eru til að opna hraðar og losar pláss. Reikningurinn þinn og skilaboð haldast. Aðeins næsta ræsing gæti tekið aðeins lengur.",
    clearConfirm: "Hreinsa",
    cleared: "Ónettengd gögn hreinsuð!",
    clearFailed: "Það virkaði ekki… reyndu aftur",
  },

  update: {
    toast: "Það er ný útgáfa!",
    reload: "Uppfæra",
    later: "Seinna",
  },

  offline: {
    label: "Þú ert án nettengingar",
  },
} as const;