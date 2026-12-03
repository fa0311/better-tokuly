export default {
  title: "Használat alkalmazásként",
  // The row in the settings list that leads here.
  settingsRow: { title: "Használat alkalmazásként", hint: "Kezdőképernyő, offline, tárhely" },

  banner: {
    label: "Hozzáadás a kezdőképernyőhöz",
    title: "Tedd a kezdőképernyődre!",
    body: "Egy koppintással nyílik, értesítésekkel",
    inAppBody: "Nyisd meg Safariban a hozzáadáshoz",
    install: "Hozzáadás",
    howTo: "Hogyan",
    dismiss: "Később",
  },

  install: {
    installedTitle: "Az alkalmazást használod!",
    installedBody: "Bármikor megnyithatod a kezdőképernyőd ikonjáról.",
    justInstalledTitle: "A kezdőképernyődre került!",
    justInstalledBody: "Mostantól a kezdőképernyőd ikonjáról nyisd meg a Tokulyt.",
    title: "Tedd a Tokulyt a kezdőképernyődre!",
    perks: {
      fast: "Egy koppintás az ikonra, és már nyitva is van",
      push: "Értesítések, ha a barátaid épp valamit csinálnak",
      calm: "Gyenge kapcsolat mellett is jól működik",
    },
    install: "Telepítés",
    howTo: "Mutasd meg, hogyan kell hozzáadni",
    hints: {
      menu: "Válaszd a „Install app” vagy az „Add to Home screen” lehetőséget a böngésző menüjéből.",
      macDock: "A Safari menüjében válaszd a Fájl → „Add to Dock” lehetőséget.",
      none: "Ez a böngésző nem tud alkalmazásokat telepíteni. Próbáld Safariban iPhone-on, vagy Chrome-ban Androidon és számítógépen.",
    },
    installedToast: "A kezdőképernyődre került! 🎉",
  },

  guide: {
    title: "A Tokuly hozzáadása a kezdőképernyőhöz",
    lead: "Három lépés, és a Tokuly úgy működik, mint egy alkalmazás!",
    inApp: {
      title: "Először nyisd meg Safariban",
      body: "Innen nem lehet hozzáadni. Válaszd a „Open in Safari” lehetőséget a menüben, vagy másold ki a hivatkozást, és illeszd be a Safariba.",
      copy: "Hivatkozás másolása",
      copied: "Másolva! Illeszd be a Safariba",
      copyFailed: "Nem sikerült másolni… nyomd hosszan a címet a másoláshoz",
    },
    steps: {
      share: {
        title: "Koppints a Megosztás gombra",
        safari: "A Safari sávjában van. Ha nem látod, a „…” alatt keresd.",
        browser: "A címsor mellett van.",
      },
      add: { title: "Válaszd a „Add to Home Screen” lehetőséget", body: "Görgess lejjebb, hogy megtaláld." },
      confirm: { title: "Koppints a jobb felső sarokban a „Add” gombra", body: "És a Tokuly a kezdőképernyődön van!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Másolás",
      addToHome: "Hozzáadás a kezdőképernyőhöz",
      bookmark: "Könyvjelző hozzáadása",
      cancel: "Mégse",
      add: "Hozzáadás",
    },
    done: "Értem!",
  },

  status: {
    title: "Most",
    install: {
      label: "Telepítve",
      yes: "Igen",
      no: "Még nem",
      yesHint: "A telepített alkalmazást nézed.",
      noHint: "A Tokulyt a böngészőben nézed.",
    },
    push: {
      label: "Push-értesítések",
      on: "Be",
      off: "Ki",
      blocked: "Tiltva",
      unsupported: "Nem támogatott",
      onHint: "Ez az eszköz akkor is megkapja az értesítéseidet, ha a Tokuly zárva van.",
      offHint: "Kapcsold be, hogy azonnal hallj a barátaidról.",
      blockedHint: "A böngésződ beállításai tiltják az értesítéseket ezen az oldalon.",
      unsupportedHint: "Ez a böngésző nem támogatja a push-értesítéseket.",
      needsInstallHint:
        "iPhone-on és iPaden az értesítések csak akkor működnek, ha a Tokuly a kezdőképernyődön van.",
      open: "Értesítési beállítások megnyitása",
    },
    offline: {
      label: "Offline készen",
      ready: "Kész",
      preparing: "Előkészítés",
      unsupported: "Nem támogatott",
      readyHint:
        "Ha elveszíted a kapcsolatot, egy várakozó képernyő jelenik meg, majd magától visszatér hozzád.",
      preparingHint: "Már majdnem kész.",
      unsupportedHint: "Kapcsolat nélkül ez a böngésző a saját hibaoldalát mutatja.",
    },
    version: {
      label: "Verzió",
      latest: "Napos",
      update: "Frissítés elérhető",
      latestHint: "A legújabb Tokulyt használod.",
      updateHint: "Van egy új verzió. A frissítés újratölti ezt a képernyőt.",
      check: "Ellenőrzés",
      apply: "Frissítés",
      upToDate: "A legújabb verziót használod!",
    },
  },

  storage: {
    title: "Tárhely",
    lead: "Mennyit tárol a Tokuly ezen az eszközön.",
    used: "használatban",
    of: "a {{quota}} felhasználható mennyiségből",
    meter: "Használt tárhely",
    unknown: "Ez a böngésző nem mondja meg, mennyi van használatban.",
    files: "Gyorsabb megnyitáshoz mentett fájlok: {{count}}",
    clear: "Offline adatok törlése",
    clearTitle: "Törlöd az offline adatokat?",
    clearBody:
      "Ez eltávolítja a gyorsabb megnyitáshoz mentett fájlokat, és felszabadít helyet. A fiókod és az üzeneteid megmaradnak. Csak a következő indítás tarthat egy kicsit tovább.",
    clearConfirm: "Törlés",
    cleared: "Offline adatok törölve!",
    clearFailed: "Ez nem sikerült… próbáld újra",
  },

  update: {
    toast: "Van egy új verzió!",
    reload: "Frissítés",
    later: "Később",
  },

  offline: {
    label: "Offline vagy",
  },
} as const;
