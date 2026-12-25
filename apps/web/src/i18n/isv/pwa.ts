export default {
  title: "Koristati kako aplikaciju",
  // The row in the settings list that leads here.
  settingsRow: { title: "Koristati kako aplikaciju", hint: "Domovy ekran, offline, hranjenje" },

  banner: {
    label: "Dodati na domovy ekran",
    title: "Dodaj na svoj domovy ekran!",
    body: "Otvorjaje se jedným dotykom, s uvědomjenjami",
    inAppBody: "Otvori jego v Safari, aby dodati",
    install: "Dodati",
    howTo: "Kako",
    dismiss: "Pozdněje",
  },

  install: {
    installedTitle: "Ty koristaješ aplikaciju!",
    installedBody: "Otvarjaj ju iz ikony na svojem domovom ekranu kogda-koli hočeš.",
    justInstalledTitle: "Dodano na tvoj domovy ekran!",
    justInstalledBody: "Od tutčas otvarjaj Tokuly iz jego ikony na svojem domovom ekranu.",
    title: "Dodaj Tokuly na svoj domovy ekran!",
    perks: {
      fast: "Jedn dotyk na ikonu i ono jest otvoreno",
      push: "Uvědomjenja, kogda tvoji prijatelji něčto dělajut",
      calm: "Drži spokojnost pri slaboj svezě",
    },
    install: "Instalovati",
    howTo: "Pokazati kako dodati",
    hints: {
      menu: "Izberi „Instalovati aplikaciju“ abo „Dodati na domovy ekran“ iz menju prěgledača.",
      macDock: "V menu baru Safari izberi File → „Dodati do Dock“.",
      none: "Tutoj prěgledač ne može instalovati aplikacije. Pokušaj Safari na iPhone, abo Chrome na Android i kompjuterah.",
    },
    installedToast: "Dodano na tvoj domovy ekran! 🎉",
  },

  guide: {
    title: "Dodavanje Tokuly na tvoj domovy ekran",
    lead: "Tri kroky i Tokuly rabotaje kako aplikacija!",
    inApp: {
      title: "Prvo, otvori jego v Safari",
      body: "Ne može byti dodano iznutri tutoj aplikacije. Izberi „Otvoriti v Safari“ iz menju, abo kopiruj link i vloži jego v Safari.",
      copy: "Kopirovati link",
      copied: "Kopirovano! Vloži jego v Safari",
      copyFailed: "Ne moglo se kopirovati… natisni i drži adres, aby kopirovati",
    },
    steps: {
      share: {
        title: "Dotykni knopku Poděliti",
        safari: "Ona jest v baru Safari. Ako ne vidiš ju, pogledaj vnutri „…“.",
        browser: "Ona jest okolo adresnogo polja.",
      },
      add: { title: "Izberi „Dodati na domovy ekran“", body: "Prokruti vniz, aby najdti ju." },
      confirm: { title: "Dotykni „Dodati“ v vrhnjem pravom", body: "I Tokuly jest na tvojem domovom ekranu!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopirovati",
      addToHome: "Dodati na domovy ekran",
      bookmark: "Dodati zakladku",
      cancel: "Otměniti",
      add: "Dodati",
    },
    done: "Razuměl jesm!",
  },

  status: {
    title: "Tutčas",
    install: {
      label: "Instalovano",
      yes: "Da",
      no: "Ješče ne",
      yesHint: "Ty glediš na instalovanu aplikaciju.",
      noHint: "Ty glediš na Tokuly v prěgledaču.",
    },
    push: {
      label: "Push-uvědomjenja",
      on: "Vkl",
      off: "Izkl",
      blocked: "Blokovano",
      unsupported: "Nepoddrživano",
      onHint: "Tuto ustrojstvo dostavaje tvoje uvědomjenja daže kogda Tokuly jest zatvoreny.",
      offHint: "Vključi jih, aby slyšati od tvojih prijateljev tutčas.",
      blockedHint: "Nastavjenja tvojego prěgledača blokujut uvědomjenja dlja tutogo sajta.",
      unsupportedHint: "Tutoj prěgledač ne poddrživaje push-uvědomjenja.",
      needsInstallHint:
        "Na iPhone i iPad uvědomjenja rabotajut, kogda Tokuly jest na tvojem domovom ekranu.",
      open: "Otvoriti nastavjenja uvědomjenij",
    },
    offline: {
      label: "Gotovo offline",
      ready: "Gotovo",
      preparing: "Prigotovjenje",
      unsupported: "Nepoddrživano",
      readyHint:
        "Izgubiš svez i ekran čekanja prějme, potom vrati tebe sam.",
      preparingHint: "Skoro gotovo.",
      unsupportedHint: "Bez svezy tutoj prěgledač pokazyvaje svoju vlastnu stranicu pogrěšky.",
    },
    version: {
      label: "Versija",
      latest: "Aktualna",
      update: "Obnovjenje gotovo",
      latestHint: "Ty jesi na najnovějšem Tokuly.",
      updateHint: "Jest nova versija. Obnovjenje prěnačitaje tutoj ekran.",
      check: "Prověriti",
      apply: "Obnoviti",
      upToDate: "Ty jesi na najnovějšej versiji!",
    },
  },

  storage: {
    title: "Hranjenje",
    lead: "Koliko Tokuly drži na tutom ustrojstvu.",
    used: "v upotrěbě",
    of: "iz {{quota}}, ktore može koristiti",
    meter: "Hranjenje v upotrěbě",
    unknown: "Tutoj prěgledač ne govori, koliko jest v upotrěbě.",
    files: "Fajly sohranene dlja bržego otvorjenja: {{count}}",
    clear: "Očistiti offline dane",
    clearTitle: "Očistiti offline dane?",
    clearBody:
      "To udali fajly sohranene dlja bržego otvorjenja i osvobodi město. Tvoje konto i poslanja ostavajut. Samo slědujuči start može trvati malo dolže.",
    clearConfirm: "Očistiti",
    cleared: "Offline dane očiščene!",
    clearFailed: "To ne srabotalo… pokušaj iznovo",
  },

  update: {
    toast: "Jest nova versija!",
    reload: "Obnoviti",
    later: "Pozdněje",
  },

  offline: {
    label: "Ty jesi offline",
  },
} as const;
