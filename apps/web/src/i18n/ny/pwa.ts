export default {
  title: "Gwiritsani ntchito ngati pulogalamu",
  // The row in the settings list that leads here.
  settingsRow: { title: "Gwiritsani ntchito ngati pulogalamu", hint: "Sikirini yakunyumba, popanda intaneti, kusungirako" },

  banner: {
    label: "Onjezani pa Sikirini Yakunyumba",
    title: "Onjezani pa Sikirini Yanu Yakunyumba!",
    body: "Imatseguka ndi kukhudza kamodzi, ndi zidziwitso",
    inAppBody: "Tsegulani mu Safari kuti muwonjezere",
    install: "Onjezani",
    howTo: "Mmene mungachitire",
    dismiss: "Pambuyo pake",
  },

  install: {
    installedTitle: "Mukugwiritsa ntchito pulogalamuyi!",
    installedBody: "Tsegulani kuchokera pa chithunzi cha pa sikirini yakunyumba nthawi iliyonse yomwe mukufuna.",
    justInstalledTitle: "Yawonjezedwa pa Sikirini Yakunyumba!",
    justInstalledBody: "Kuyambira pano, tsegulani Tokuly pa chithunzi chake cha pa sikirini yakunyumba.",
    title: "Onjezani Tokuly pa Sikirini Yanu Yakunyumba!",
    perks: {
      fast: "Kukhudza kamodzi pa chithunzi, ndipo yatseguka",
      push: "Zidziwitso pamene anzanu akuchita zinthu",
      calm: "Imagwira bwino ngakhale intaneti ikufooka",
    },
    install: "Ikani",
    howTo: "Ndisonyezeni mmene ndiwonjezera",
    hints: {
      menu: "Sankhani “Ikani pulogalamu” kapena “Onjezani pa sikirini yakunyumba” kuchokera mu menyu ya msakatuli wanu.",
      macDock: "Mu menyu ya Safari, sankhani Fayilo → “Onjezani ku Dock”.",
      none: "Msakatuli uwu sukhoza kuyika mapulogalamu. Yesani Safari pa iPhone, kapena Chrome pa Android ndi makompyuta.",
    },
    installedToast: "Yawonjezedwa pa Sikirini Yakunyumba! 🎉",
  },

  guide: {
    title: "Kuwonjezera Tokuly pa Sikirini Yakunyumba",
    lead: "Masitepe atatu ndipo Tokuly imagwira ngati pulogalamu!",
    inApp: {
      title: "Choyamba, tsegulani mu Safari",
      body: "Sizingawonjezedwe kuchokera mkati mwa pulogalamuyi. Sankhani “Tsegulani mu Safari” kuchokera mu menyu, kapena koperani ulalo ndipo muupake mu Safari.",
      copy: "Koperani ulalo",
      copied: "Zakopedwa! Ziyikeni mu Safari",
      copyFailed: "Sizinakope… gwiritsani adilesiyo kwanthawi yayitali kuti muikope",
    },
    steps: {
      share: {
        title: "Dinani batani la Kugawana",
        safari: "Lili pa bar ya Safari. Ngati simukuwona, yang'anani mkati mwa “…”.",
        browser: "Lili pafupi ndi bar ya adilesi.",
      },
      add: { title: "Sankhani “Onjezani pa Sikirini Yakunyumba”", body: "Tsikani pansi kuti muipeze." },
      confirm: { title: "Dinani “Onjezani” kukona yakumtunda", body: "Ndipo Tokuly yafika pa sikirini yakunyumba!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Koperani",
      addToHome: "Onjezani pa Sikirini Yakunyumba",
      bookmark: "Onjezani ku Zosungidwa",
      cancel: "Letsani",
      add: "Onjezani",
    },
    done: "Ndazimvetsa!",
  },

  status: {
    title: "Pakali pano",
    install: {
      label: "Yayikidwa",
      yes: "Inde",
      no: "Sikadali",
      yesHint: "Mukuyang'ana pulogalamu yomwe yayikidwa.",
      noHint: "Pakali pano mukuyang'ana Tokuly mu msakatuli.",
    },
    push: {
      label: "Zidziwitso za push",
      on: "Yatsegulidwa",
      off: "Yazimitsidwa",
      blocked: "Yoletsedwa",
      unsupported: "Sizothandizidwa",
      onHint: "Chipangizo ichi chimawona zidziwitso zanu ngakhale Tokuly yatsekedwa.",
      offHint: "Zitseguleni kuti mumve kwa anzanu nthawi yomweyo.",
      blockedHint: "Zokonda za msakatuli wanu zikuletsa zidziwitso za tsamba lino.",
      unsupportedHint: "Msakatuli uwu sukuthandizira zidziwitso za push.",
      needsInstallHint:
        "Pa iPhone ndi iPad, zidziwitso zimagwira ntchito Tokuly ikakhala pa sikirini yakunyumba.",
      open: "Tsegulani zokonda za zidziwitso",
    },
    offline: {
      label: "Yakonzeka popanda intaneti",
      ready: "Yakonzeka",
      preparing: "Ikukonzekera",
      unsupported: "Sizothandizidwa",
      readyHint:
        "Intaneti ikatha, sikirini yodikirira imatenga malo, kenako imakubwezerani yokha.",
      preparingHint: "Yatsala pang'ono kukonzekera.",
      unsupportedHint: "Popanda intaneti, msakatuli uwu ukuwonetsa tsamba lake la zolakwika.",
    },
    version: {
      label: "Mtundu",
      latest: "Waposachedwa",
      update: "Zosintha zakonzeka",
      latestHint: "Mukugwiritsa ntchito Tokuly yatsopano kwambiri.",
      updateHint: "Pali mtundu watsopano. Kusintha kumadzaza sikirini iyi kachiwiri.",
      check: "Yang'anani",
      apply: "Sinthani",
      upToDate: "Muli pa mtundu waposachedwa!",
    },
  },

  storage: {
    title: "Malo osungira",
    lead: "Kuchuluka kwa zomwe Tokuly imasungira pa chipangizo ichi.",
    used: "ikugwiritsidwa ntchito",
    of: "mwa {{quota}} yomwe ingagwiritsiridwe ntchito",
    meter: "Malo osungira omwe akugwiritsidwa ntchito",
    unknown: "Msakatuli uwu suwuza kuchuluka komwe kukugwiritsidwa ntchito.",
    files: "Mafayilo osungidwa kuti atsegule mwachangu: {{count}}",
    clear: "Chotsani deta ya popanda intaneti",
    clearTitle: "Chotsani deta ya popanda intaneti?",
    clearBody:
      "Izi zimachotsa mafayilo osungidwa kuti atsegule mwachangu ndi kumasula malo. Akaunti yanu ndi mauthenga zimasungidwa. Kungoyambitsa kotsatira kungatenge nthawi pang'ono.",
    clearConfirm: "Chotsani",
    cleared: "Deta ya popanda intaneti yachotsedwa!",
    clearFailed: "Sizinatheke… yesaninso",
  },

  update: {
    toast: "Pali mtundu watsopano!",
    reload: "Sinthani",
    later: "Pambuyo pake",
  },

  offline: {
    label: "Simunalumikizidwe",
  },
} as const;