export default {
  title: "Als App bruuche",
  // The row in the settings list that leads here.
  settingsRow: { title: "Als App bruuche", hint: "Startbildschirm, offline, Speicher" },

  banner: {
    label: "Zum Startbildschirm dezuefüege",
    title: "Zu dim Startbildschirm dezuefüege!",
    body: "Öffnet mit eim Tipp, mit Benachrichtigunge",
    inAppBody: "Öffn's i Safari, zum's dezuezufüege",
    install: "Dezuefüege",
    howTo: "Wie?",
    dismiss: "Spöter",
  },

  install: {
    installedTitle: "Du bruuchsch d'App!",
    installedBody: "Öffn sie über s'Icon uf dim Startbildschirm, wänn du wetsch.",
    justInstalledTitle: "Zum Startbildschirm dezuegfüegt!",
    justInstalledBody: "Von jetzt ab öffnsch Tokuly über s'Icon uf dim Startbildschirm.",
    title: "Tokuly zu dim Startbildschirm dezuefüege!",
    perks: {
      fast: "En Tipp uf s'Icon, und sie isch offe",
      push: "Benachrichtigunge, wänn dini Fründ öppis mache",
      calm: "Bliibt ruhig au bi schlechter Verbindung",
    },
    install: "Installiere",
    howTo: "Zeig mir, wie's gaht",
    hints: {
      menu: "Wähl “App installiere” oder “Zum Startbildschirm dezuefüege” im Menü vo dim Browser.",
      macDock: "I Safari sine Menüleischte “Ablage” → “Zum Dock dezuefüege” wähle.",
      none: "Dä Browser cha kei App installiere. Versuech Safari uf em iPhone oder Chrome uf Android und Computer.",
    },
    installedToast: "Zum Startbildschirm dezuegfüegt! 🎉",
  },

  guide: {
    title: "Tokuly zum Startbildschirm dezuefüege",
    lead: "Drei Schritt, und Tokuly funktioniert wie en App!",
    inApp: {
      title: "Zerscht i Safari öffne",
      body: "Das gaht nöd us dere App use. Wähl “I Safari öffne” im Menü, oder kopier de Link und füg en i Safari ii.",
      copy: "Link kopiere",
      copied: "Kopiert! Füg en i Safari ii",
      copyFailed: "Het nöd chönne kopiert werde… drück lang uf d'Adräss, zum sie z kopiere",
    },
    steps: {
      share: {
        title: "Tipp uf de Teile-Knopf",
        safari: "Er isch i Safari sine Leischt. Wenn du en nöd gsehsch, lueg under “…”.",
        browser: "Er isch näbe der Adrässleischt.",
      },
      add: { title: "Wähl “Zum Startbildschirm dezuefüege”", body: "Scroll abe, zum's z finde." },
      confirm: { title: "Tipp obe rächts uf “Dezuefüege”", body: "Und Tokuly isch uf dim Startbildschirm!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopiere",
      addToHome: "Zum Startbildschirm dezuefüege",
      bookmark: "Lesezeiche dezuefüege",
      cancel: "Abbräche",
      add: "Dezuefüege",
    },
    done: "Verstande!",
  },

  status: {
    title: "Grad jetzt",
    install: {
      label: "Installiert",
      yes: "Ja",
      no: "No nöd",
      yesHint: "Du luegst di installiert App aa.",
      noHint: "Du luegst Tokuly im Browser aa.",
    },
    push: {
      label: "Push-Benachrichtigunge",
      on: "Aa",
      off: "Us",
      blocked: "Gblockt",
      unsupported: "Nöd unterstützt",
      onHint: "Das Grät überchunnt dini Benachrichtigunge, au wänn Tokuly zue isch.",
      offHint: "Schalt sie aa, zum direkt vo dine Fründ z höre.",
      blockedHint: "D'Iistellige vo dim Browser blockiere d'Benachrichtigunge für die Siite.",
      unsupportedHint: "Dä Browser unterstützt kei Push-Benachrichtigunge.",
      needsInstallHint:
        "Uf iPhone und iPad funktioniered d'Benachrichtigunge, sobald Tokuly uf em Startbildschirm isch.",
      open: "Benachrichtigungs-Iistellige öffne",
    },
    offline: {
      label: "Bereit für offline",
      ready: "Bereit",
      preparing: "Wird vorbereitet",
      unsupported: "Nöd unterstützt",
      readyHint:
        "Wenn d'Verbindig wäg isch, chunnt en Wartebildschirm und bringt dich vo sälber zrugg.",
      preparingHint: "Fasch bereit.",
      unsupportedHint: "Ohni Verbindung zeigt dä Browser sini eigeni Fehlersiite.",
    },
    version: {
      label: "Version",
      latest: "Uf em neuste Stand",
      update: "Update bereit",
      latestHint: "Du hesch die neusti Tokuly-Version.",
      updateHint: "Es git en nöii Version. S'Update läd die Siite nomal.",
      check: "Prüefe",
      apply: "Update",
      upToDate: "Du hesch die neusti Version!",
    },
  },

  storage: {
    title: "Speicher",
    lead: "Wie vill Tokuly uf däm Grät behaltet.",
    used: "in Bruuch",
    of: "vo de {{quota}}, wo's bruuche dörf",
    meter: "Speicher in Bruuch",
    unknown: "Dä Browser sägt nöd, wie vill in Bruuch isch.",
    files: "Dateie für schnällers Öffne: {{count}}",
    clear: "Offline-Date lösche",
    clearTitle: "Offline-Date lösche?",
    clearBody:
      "Das entfernt d'Dateie für schnällers Öffne und macht Platz frei. Din Konto und dini Nachrichte bliibed. Nur de nächsti Start chönnt en chli länger duure.",
    clearConfirm: "Lösche",
    cleared: "Offline-Date glöscht!",
    clearFailed: "Das het nöd funktioniert… versuech's nomal",
  },

  update: {
    toast: "Es git en nöii Version!",
    reload: "Update",
    later: "Spöter",
  },

  offline: {
    label: "Du bisch offline",
  },
} as const;
