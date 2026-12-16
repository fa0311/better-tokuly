export default {
  title: "Pakai sabagai aplikasi",
  // The row in the settings list that leads here.
  settingsRow: { title: "Pakai sabagai aplikasi", hint: "Layar Utamo, luring, panyimpanan" },

  banner: {
    label: "Tambah ka Layar Utamo",
    title: "Tambah ka Layar Utamo ang!",
    body: "Tabukak jo satu ketukan, jo pambaritahuan",
    inAppBody: "Bukak di Safari untuak manambahnyo",
    install: "Tambah",
    howTo: "Caronyo",
    dismiss: "Nanti",
  },

  install: {
    installedTitle: "Ang lah pakai aplikasinyo!",
    installedBody: "Bukak dari ikon di Layar Utamo ang kapan sajo.",
    justInstalledTitle: "Lah ditambah ka Layar Utamo!",
    justInstalledBody: "Mulai kini, bukak Tokuly dari ikonnyo di Layar Utamo ang.",
    title: "Tambah Tokuly ka Layar Utamo ang!",
    perks: {
      fast: "Satu ketukan pado ikon, langsuang tabukak",
      push: "Pambaritahuan katiko kawan ang sadang aktif",
      calm: "Tatap tenang walau jaringan lamah",
    },
    install: "Pasang",
    howTo: "Tampiakkan caronyo",
    hints: {
      menu: "Piliah “Pasang aplikasi” atau “Tambah ka Layar Utamo” dari menu browser ang.",
      macDock: "Di bar menu Safari, piliah File → “Tambah ka Dock”.",
      none: "Browser ko indak dapek mamasing aplikasi. Cubo Safari di iPhone, atau Chrome di Android jo komputer.",
    },
    installedToast: "Lah ditambah ka Layar Utamo! 🎉",
  },

  guide: {
    title: "Manambah Tokuly ka Layar Utamo",
    lead: "Tigo langkah sajo, mangko Tokuly bakarajo sabagai aplikasi!",
    inApp: {
      title: "Partamo, bukak di Safari",
      body: "Indak dapek ditambah dari dalam aplikasi ko. Piliah “Bukak di Safari” dari menu, atau salin tautannyo jo tampal di Safari.",
      copy: "Salin tautan",
      copied: "Lah disalin! Tampal di Safari",
      copyFailed: "Indak dapek manyalin… tahan alamaiknyo untuak manyalin",
    },
    steps: {
      share: {
        title: "Tekan tombol Bagikan",
        safari: "Ado di bar Safari. Kalau indak nampak, cari di dalam “…”.",
        browser: "Ado di sampiang bar alamaik.",
      },
      add: { title: "Piliah “Tambah ka Layar Utamo”", body: "Geser ka bawah untuak manamukannyo." },
      confirm: { title: "Tekan “Tambah” di kanan ateh", body: "Mangko Tokuly lah di Layar Utamo ang!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Salin",
      addToHome: "Tambah ka Layar Utamo",
      bookmark: "Tambah Tando Buku",
      cancel: "Batalkan",
      add: "Tambah",
    },
    done: "Lah paham!",
  },

  status: {
    title: "Kini ko",
    install: {
      label: "Lah tapasang",
      yes: "Yo",
      no: "Alun",
      yesHint: "Ang sadang mancaliak aplikasi nan lah tapasang.",
      noHint: "Ang sadang mancaliak Tokuly di browser.",
    },
    push: {
      label: "Pambaritahuan push",
      on: "Aktif",
      off: "Nonaktif",
      blocked: "Diblokir",
      unsupported: "Indak didukung",
      onHint: "Paranti ko mandapek pambaritahuan ang walau Tokuly lah ditutuik.",
      offHint: "Aktifkan supayo langsuang mandengar kabar dari kawan ang.",
      blockedHint: "Pangaturan browser ang mamblokir pambaritahuan untuak situs ko.",
      unsupportedHint: "Browser ko indak mandukung pambaritahuan push.",
      needsInstallHint:
        "Di iPhone jo iPad, pambaritahuan barfungsi sasudah Tokuly ado di Layar Utamo ang.",
      open: "Bukak pangaturan pambaritahuan",
    },
    offline: {
      label: "Siap luring",
      ready: "Siap",
      preparing: "Sadang disiapkan",
      unsupported: "Indak didukung",
      readyHint:
        "Kalau koneksi putuih, layar tunggu ka muncul, kamudian ang dibaliakan surang.",
      preparingHint: "Hampir siap.",
      unsupportedHint: "Tanpa koneksi, browser ko manampiakkan halaman galatnyo surang.",
    },
    version: {
      label: "Versi",
      latest: "Lah mutakhir",
      update: "Ado pembaruan",
      latestHint: "Ang pakai Tokuly nan paliang baru.",
      updateHint: "Ado versi baru. Memperbarui ka mamuat ulang layar ko.",
      check: "Cek",
      apply: "Perbarui",
      upToDate: "Ang pakai versi nan paliang baru!",
    },
  },

  storage: {
    title: "Panyimpanan",
    lead: "Sabarapo banyak Tokuly manyimpan di paranti ko.",
    used: "digunoan",
    of: "dari {{quota}} nan boleh dipakai",
    meter: "Panyimpanan nan digunoan",
    unknown: "Browser ko indak manyabuik sabarapo nan digunoan.",
    files: "Berkas disimpan untuak mambukak labiah capat: {{count}}",
    clear: "Hapuih data luring",
    clearTitle: "Hapuih data luring?",
    clearBody:
      "Iko manghapuih berkas nan disimpan untuak mambukak labiah capat jo manyisakan ruang. Akun jo pasan ang tatap ado. Hanyo pambukaan barikuiknyo nan mungkin agak labiah lamo.",
    clearConfirm: "Hapuih",
    cleared: "Data luring lah dihapuih!",
    clearFailed: "Indak barasil… cubo lai",
  },

  update: {
    toast: "Ado versi baru!",
    reload: "Perbarui",
    later: "Nanti",
  },

  offline: {
    label: "Ang sadang luring",
  },
} as const;
