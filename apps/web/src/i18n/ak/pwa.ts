export default {
  title: "Fa di dwuma sɛ app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Fa di dwuma sɛ app", hint: "Home Screen, offline, nkora" },

  banner: {
    label: "Fa ka Home Screen ho",
    title: "Fa ka wo Home Screen ho!",
    body: "Wobue no prɛko pɛ, na amanneɛbɔ nso wɔ hɔ",
    inAppBody: "Bue no wɔ Safari mu na wode aka ho",
    install: "Fa ka ho",
    howTo: "Sɛnea",
    dismiss: "Akyiri",
  },

  install: {
    installedTitle: "Wode app no redi dwuma!",
    installedBody: "Bue no fi ahyɛnsodeɛ a ɛwɔ wo Home Screen so bere biara wopɛ.",
    justInstalledTitle: "Wɔde aka wo Home Screen ho!",
    justInstalledBody: "Fi seesei ase, bue Tokuly fi ne ahyɛnsodeɛ a ɛwɔ wo Home Screen so.",
    title: "Fa Tokuly ka wo Home Screen ho!",
    perks: {
      fast: "Chia ahyɛnsodeɛ no pɛn baako na wabue",
      push: "Amanneɛbɔ bere a wo nnamfo reyɛ biribi",
      calm: "Ɛdwo mpo sɛ nkitahodi no mu nni ahoɔden",
    },
    install: "Fa hyɛ afiri mu",
    howTo: "Kyerɛ me sɛnea wode bɛka ho",
    hints: {
      menu: "Paw “Install app” anaa “Add to Home screen” fi wo browser no menu mu.",
      macDock: "Wɔ Safari menu bar no so, paw File → “Add to Dock”.",
      none: "Browser yi ntumi nhyɛ app mu. Sɔ Safari hwɛ wɔ iPhone, anaa Chrome wɔ Android ne komputa so.",
    },
    installedToast: "Wɔde aka wo Home Screen ho! 🎉",
  },

  guide: {
    title: "Tokuly a wode bɛka wo Home Screen ho",
    lead: "Anammɔn abiɛsa na Tokuly ayɛ sɛ app!",
    inApp: {
      title: "Di kan, bue no wɔ Safari mu",
      body: "Wontumi amfa aka ho fi app yi mu. Paw “Open in Safari” fi menu mu, anaa fa link no kɔ na de gu Safari mu.",
      copy: "Fa link no kɔ",
      copied: "Wɔafaa! Gua gu Safari mu",
      copyFailed: "Antumi amfa… chia address no hɔ kyɛ na fa kɔ",
    },
    steps: {
      share: {
        title: "Chia Share bɔtn no",
        safari: "Ɛwɔ Safari bar no mu. Sɛ wonnhu a, hwɛ “…” no mu.",
        browser: "Ɛwɔ address bar no nkyɛn.",
      },
      add: { title: "Paw “Add to Home Screen”", body: "Twetwe fam na wobehu no." },
      confirm: { title: "Chia “Add” wɔ atifi nifa", body: "Na Tokuly aba wo Home Screen so!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Fa kɔ",
      addToHome: "Fa ka Home Screen ho",
      bookmark: "Fa bookmark ka ho",
      cancel: "Gyae",
      add: "Fa ka ho",
    },
    done: "Wɔate ase!",
  },

  status: {
    title: "Seesei ara",
    install: {
      label: "Wɔahyɛ mu",
      yes: "Aane",
      no: "Seesei nn",
      yesHint: "Worehwɛ app a wɔahyɛ mu no.",
      noHint: "Worehwɛ Tokuly wɔ browser mu.",
    },
    push: {
      label: "Push amanneɛbɔ",
      on: "Wɔabue",
      off: "Wɔato mu",
      blocked: "Wɔasi ano",
      unsupported: "Nni mmoa",
      onHint: "Afiri yi gye wo amanneɛbɔ mpo sɛ wato Tokuly mu a.",
      offHint: "Bue no na wo nnamfo amanneɛbɔ bedu wo nkyɛn ntɛm.",
      blockedHint: "Wo browser nhyehyɛe asi amanneɛbɔ ano wɔ saa site yi so.",
      unsupportedHint: "Browser yi nnye push amanneɛbɔ.",
      needsInstallHint:
        "Wɔ iPhone ne iPad so, amanneɛbɔ yɛ adwuma bere a Tokuly wɔ wo Home Screen so.",
      open: "Bue amanneɛbɔ nhyehyɛe",
    },
    offline: {
      label: "Ɛyɛ krado wɔ offline",
      ready: "Ɛyɛ krado",
      preparing: "Ɛrehyɛ krado",
      unsupported: "Nni mmoa",
      readyHint:
        "Sɛ nkitahodi no tu a, krataafa a ɛretwɛn bɛfa mu, na ɛsan de wo aba woankasa.",
      preparingHint: "Ebefi krado mu ntɛm.",
      unsupportedHint: "Sɛ nkitahodi nni hɔ a, browser yi kyerɛ ne mfomso krataafa.",
    },
    version: {
      label: "Version",
      latest: "Ɛyɛ foforo",
      update: "Nsakrae aba",
      latestHint: "Wode Tokuly a ɛyɛ foforo paa redi dwuma.",
      updateHint: "Version foforo wɔ hɔ. Sɛ wosakra a, wɔsan de krataafa yi ba.",
      check: "Hwɛ",
      apply: "Sakra",
      upToDate: "Wode version a ɛyɛ foforo paa redi dwuma!",
    },
  },

  storage: {
    title: "Nkora",
    lead: "Dodow a Tokuly kora wɔ afiri yi so.",
    used: "redi dwuma",
    of: "wɔ {{quota}} a wotumi de di dwuma no mu",
    meter: "Nkora a redi dwuma",
    unknown: "Browser yi nka dodow a wɔde redi dwuma no.",
    files: "Faɛl a wɔakora sɛ wobue ntɛm: {{count}}",
    clear: "Pepa offline nsɛm",
    clearTitle: "Pepa offline nsɛm?",
    clearBody:
      "Eyi pepa faɛl a wɔakora sɛ wobue ntɛm na ɛma baabi da hɔ. Wo akawnt ne wo nsɛm tra hɔ. Ntɛm a edi hɔ nko na ebia ɛbɛyɛ simma kakra.",
    clearConfirm: "Pepa",
    cleared: "Wɔapepa offline nsɛm!",
    clearFailed: "Eyi anyɛ adwuma… san sɔ hwɛ",
  },

  update: {
    toast: "Version foforo wɔ hɔ!",
    reload: "Sakra",
    later: "Akyiri",
  },

  offline: {
    label: "Wofi intanɛt so",
  },
} as const;
