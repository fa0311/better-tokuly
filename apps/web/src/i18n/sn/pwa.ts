export default {
  title: "Shandisa seapp",
  // The row in the settings list that leads here.
  settingsRow: { title: "Shandisa seapp", hint: "Skrini yekumba, pasina kubatana, kuchengetedza" },

  banner: {
    label: "Wedzera kuSkrini yekumba",
    title: "Wedzera kuSkrini yako yekumba!",
    body: "Inovhurwa nekudzvanya kamwe, nezviziviso",
    inAppBody: "Vhura muSafari kuti uiwedzere",
    install: "Wedzera",
    howTo: "Sei",
    dismiss: "Gare gare",
  },

  install: {
    installedTitle: "Uri kushandisa app!",
    installedBody: "Vhura kubva pachidhori chiri paSkrini yekumba chero nguva yaunoda.",
    justInstalledTitle: "Yawedzerwa kuSkrini yako yekumba!",
    justInstalledBody: "Kubva zvino, vhura Tokuly kubva pachidhori chayo paSkrini yekumba.",
    title: "Wedzera Tokuly kuSkrini yako yekumba!",
    perks: {
      fast: "Kudzvanya kamwe pachidhori yatovhurwa",
      push: "Zviziviso kana shamwari dzako dzine zviri kuitika",
      calm: "Inoshanda zvakanaka kunyange kubatana kusina simba",
    },
    install: "Isa",
    howTo: "Ndiratidze maitiro ekuwedzera",
    hints: {
      menu: "Sarudza “Isa app” kana “Wedzera kuSkrini yekumba” kubva kumenyu yebrowser yako.",
      macDock: "Mubhara remenu reSafari, sarudza Faira → “Wedzera kuDock”.",
      none: "Browser iyi haigoni kuisa maapp. Edza Safari pa iPhone, kana Chrome paAndroid nemakomputa.",
    },
    installedToast: "Yawedzerwa kuSkrini yekumba! 🎉",
  },

  guide: {
    title: "Kuwedzera Tokuly kuSkrini yekumba",
    lead: "Matanho matatu chete uye Tokuly inoshanda seapp!",
    inApp: {
      title: "Chekutanga, vhura muSafari",
      body: "Haigoni kuwedzerwa kubva muapp iyi. Sarudza “Vhura muSafari” kubva kumenyu, kana kopa chinongedzo wochiisa muSafari.",
      copy: "Kopa chinongedzo",
      copied: "Zvakopwa! Chiise muSafari",
      copyFailed: "Hatina kukwanisa kukopa… dzvanya uye ubate kero kuti uikope",
    },
    steps: {
      share: {
        title: "Dzvanya bhatani reGovera",
        safari: "Riri mubhara reSafari. Kana usingarione, tarisa mukati me“…”.",
        browser: "Riri pedyo nebhara rekero.",
      },
      add: { title: "Sarudza “Wedzera kuSkrini yekumba”", body: "Skira pasi kuti uiwane." },
      confirm: { title: "Dzvanya “Wedzera” kumusoro kurudyi", body: "Ipapo Tokuly yava paSkrini yako yekumba!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopa",
      addToHome: "Wedzera kuSkrini yekumba",
      bookmark: "Wedzera Bhukamaka",
      cancel: "Kanzura",
      add: "Wedzera",
    },
    done: "Zvakanaka!",
  },

  status: {
    title: "Parizvino",
    install: {
      label: "Yakaiswa",
      yes: "Hongu",
      no: "Haisati",
      yesHint: "Uri kutarisa app yakaiswa.",
      noHint: "Uri kutarisa Tokuly mubrowser.",
    },
    push: {
      label: "Zviziviso zvekutumira",
      on: "Yabatidzwa",
      off: "Yadzimwa",
      blocked: "Yavharirwa",
      unsupported: "Haisi kutsigirwa",
      onHint: "Mudziyo uyu unogamuchira zviziviso zvako kunyange Tokuly yavharwa.",
      offHint: "Zvibatidze kuti unzwe kubva kushamwari dzako pakarepo.",
      blockedHint: "Zvirongwa zvebrowser yako zvinovharira zviziviso zvesaiti iyi.",
      unsupportedHint: "Browser iyi haitsigire zviziviso zvekutumira.",
      needsInstallHint:
        "Pa iPhone ne iPad, zviziviso zvinoshanda kana Tokuly yava paSkrini yekumba.",
      open: "Vhura zvirongwa zvechiziviso",
    },
    offline: {
      label: "Yakagadzirira kushanda pasina internet",
      ready: "Yagadzirira",
      preparing: "Kuri kugadzirira",
      unsupported: "Haisi kutsigirwa",
      readyHint:
        "Kubatana kukavhunjika, skrini yekumirira inotora nzvimbo, yozokudzosera iwe pachako.",
      preparingHint: "Yava kuda kugadzirira.",
      unsupportedHint: "Pasina kubatana, browser iyi inoratidza peji rayo rechikanganiso.",
    },
    version: {
      label: "Shanduro",
      latest: "Yemazuva ano",
      update: "Kuvandudzwa kwagadzirira",
      latestHint: "Uri kushandisa Tokuly itsva kwazvo.",
      updateHint: "Pane shanduro itsva. Kuvandudza kunorodhazve skrini iyi.",
      check: "Tarisa",
      apply: "Vandudza",
      upToDate: "Uri kushandisa shanduro itsva kwazvo!",
    },
  },

  storage: {
    title: "Kuchengetedza",
    lead: "Kuti Tokuly inochengeta zvakadini pamudziyo uyu.",
    used: "iri kushandiswa",
    of: "pa{{quota}} yainogona kushandisa",
    meter: "Kuchengetedza kuri kushandiswa",
    unknown: "Browser iyi haitauri kuti zvakadini zviri kushandiswa.",
    files: "Mafaira akachengetwa kuti avhurwe nekukurumidza: {{count}}",
    clear: "Bvisa data risina kubatana",
    clearTitle: "Bvisa data risina kubatana?",
    clearBody:
      "Izvi zvinobvisa mafaira akachengetwa kuti avhurwe nekukurumidza uye zvinosunungura nzvimbo. Akaundi yako nemameseji zvinoramba zviripo. Pangotangazve chete zvingatora nguva yakati rebei.",
    clearConfirm: "Bvisa",
    cleared: "Data risina kubatana rabviswa!",
    clearFailed: "Izvo hazvina kushanda… edza zvakare",
  },

  update: {
    toast: "Pane shanduro itsva!",
    reload: "Vandudza",
    later: "Gare gare",
  },

  offline: {
    label: "Hauna kubatana neinternet",
  },
} as const;
