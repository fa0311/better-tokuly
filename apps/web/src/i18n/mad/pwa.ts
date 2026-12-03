export default {
  title: "Angghuy mènangka app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Angghuy mènangka app", hint: "Layar Utama, offline, panyimpenan" },

  banner: {
    label: "Tambâ ka Layar Utama",
    title: "Tambâ ka Layar Utama bâ'na!",
    body: "Bukka' kalabân sèttong tèkan, bâ' notifikasi",
    inAppBody: "Bukka' è Safari kaangguy nambâ",
    install: "Tambâ",
    howTo: "Carana",
    dismiss: "Mangkèn",
  },

  install: {
    installedTitle: "Bâ'na amangghuy app!",
    installedBody: "Bukka' dhâri ikon è Layar Utama kapan bâi bâ'na terro.",
    justInstalledTitle: "La ètambâ ka Layar Utama!",
    justInstalledBody: "Sajjhâ' sateya, bukka' Tokuly dhâri ikonna è Layar Utama.",
    title: "Tambâ Tokuly ka Layar Utama bâ'na!",
    perks: {
      fast: "Sèttong tèkan è ikon, langsung èbukka'",
      push: "Notifikasi mon kanca-kanca bâ'na ngalakon sè bhâi",
      calm: "Tetep tentrem mon jaringanna lemah",
    },
    install: "Pasang",
    howTo: "Tuduhaghi carana nambâ",
    hints: {
      menu: "Pilih “Pasang app” atawa “Tambâ ka Layar Utama” dhâri menu browser bâ'na.",
      macDock: "È baris menu Safari, pilih Berkas → “Tambâ ka Dock”.",
      none: "Browser arè ta' bisa masang app. Coba Safari è iPhone, atawa Chrome è Android sareng komputer.",
    },
    installedToast: "La ètambâ ka Layar Utama! 🎉",
  },

  guide: {
    title: "Nambâ Tokuly ka Layar Utama",
    lead: "Tellang langkah, Tokuly bisa èangghuy kadhi app!",
    inApp: {
      title: "Kapèng sèttong, bukka' è Safari",
      body: "Ta' bisa ètambâ dhâri dinna' app. Pilih “Bukka' è Safari” dhâri menu, atawa nyalin tautan sareng nèmpèl è Safari.",
      copy: "Nyalin tautan",
      copied: "La ènyalin! Tèmpèl è Safari",
      copyFailed: "Ta' bisa ènyalin… tèkan terus alamat jiyâ kaangguy nyalin",
    },
    steps: {
      share: {
        title: "Tèkan tombol Baghâ",
        safari: "Bâdhâ è baris Safari. Mon ta' katon, tèngali è dinna' “…”.",
        browser: "Bâdhâ è samping baris alamat.",
      },
      add: { title: "Pilih “Tambâ ka Layar Utama”", body: "Gulir ka bâbâ kaangguy nemmo." },
      confirm: { title: "Tèkan “Tambâ” è sudut kanan attas", body: "Sareng Tokuly la bâdhâ è Layar Utama!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Nyalin",
      addToHome: "Tambâ ka Layar Utama",
      bookmark: "Tambâ Tandhâ",
      cancel: "Batal",
      add: "Tambâ",
    },
    done: "Ngartos!",
  },

  status: {
    title: "Sateya",
    install: {
      label: "La èpasang",
      yes: "Iya",
      no: "Ghurung",
      yesHint: "Bâ'na nèngali app sè la èpasang.",
      noHint: "Bâ'na nèngali Tokuly è browser.",
    },
    push: {
      label: "Push notifikasi",
      on: "Nyala",
      off: "Matè",
      blocked: "Èblokir",
      unsupported: "Ta' èdhukung",
      onHint: "Parangkat arè nètèrima notifikasi bâ'na sanajan Tokuly ètutup.",
      offHint: "Nyalèm kaangguy nètèrima kabar dhâri kanca-kanca bâ'na langkung.",
      blockedHint: "Pangaturan browser bâ'na blokir notifikasi kaangguy situs arè.",
      unsupportedHint: "Browser arè ta' ngadu push notifikasi.",
      needsInstallHint:
        "È iPhone sareng iPad, notifikasi bisa èkalakon samponna Tokuly bâdhâ è Layar Utama.",
      open: "Bukka' pangaturan notifikasi",
    },
    offline: {
      label: "Siap offline",
      ready: "Siap",
      preparing: "Èsiyapaghi",
      unsupported: "Ta' èdhukung",
      readyHint:
        "Mon jaringan putus, layar tunggu sè ngalebbur, terros bâ'na èbâliaghi dhibi'.",
      preparingHint: "Sekkètrek siap.",
      unsupportedHint: "Mon ta' bâ' jaringan, browser arè nuduhaghi kaca kasalahanna dhibi'.",
    },
    version: {
      label: "Vèrsi",
      latest: "Paling anyar",
      update: "Pembaruan siap",
      latestHint: "Bâ'na ngangguy Tokuly sè paling anyar.",
      updateHint: "Bâ' vèrsi anyar. Anyaraghi bakalè muat polè layar arè.",
      check: "Parèksa",
      apply: "Anyaraghi",
      upToDate: "Bâ'na ngangguy vèrsi sè paling anyar!",
    },
  },

  storage: {
    title: "Panyimpenan",
    lead: "Sabaraha bânnya' sè èsimpen Tokuly è parangkat arè.",
    used: "èangghuy",
    of: "dhâri {{quota}} sè èbolehaghi èangghuy",
    meter: "Panyimpenan sè èangghuy",
    unknown: "Browser arè ta' nyebbutaghi sabaraha sè èangghuy.",
    files: "Berkas sè èsimpen kaangguy lèkas mbukka': {{count}}",
    clear: "Bersihaghi data offline",
    clearTitle: "Bersihaghi data offline?",
    clearBody:
      "Arè ngèbus berkas-berkas sè èsimpen kaangguy lèkas mbukka' sareng mardhâ'aghi roang. Akun sareng pesen-pesen bâ'na tetep. Coma wakto mbukka' satek sè mungkin agak lèma'.",
    clearConfirm: "Bersihaghi",
    cleared: "Data offline la èbersihaghi!",
    clearFailed: "Arè ta' hasil… coba polè",
  },

  update: {
    toast: "Bâ' vèrsi anyar!",
    reload: "Anyaraghi",
    later: "Mangkèn",
  },

  offline: {
    label: "Bâ'na offline",
  },
} as const;
