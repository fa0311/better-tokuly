export default {
  title: "Brug som app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Brug som app", hint: "Hjemmeskærm, offline, lagerplads" },

  banner: {
    label: "Føj til hjemmeskærmen",
    title: "Føj til din hjemmeskærm!",
    body: "Åbner med ét tryk, med notifikationer",
    inAppBody: "Åbn den i Safari for at føje den til",
    install: "Tilføj",
    howTo: "Hvordan",
    dismiss: "Senere",
  },

  install: {
    installedTitle: "Du bruger appen!",
    installedBody: "Åbn den fra ikonet på din hjemmeskærm, når du vil.",
    justInstalledTitle: "Føjet til din hjemmeskærm!",
    justInstalledBody: "Fra nu af kan du åbne Tokuly fra ikonet på din hjemmeskærm.",
    title: "Føj Tokuly til din hjemmeskærm!",
    perks: {
      fast: "Ét tryk på ikonet, og den er åben",
      push: "Notifikationer, når dine venner laver noget",
      calm: "Holder hovedet koldt på en svag forbindelse",
    },
    install: "Installer",
    howTo: "Vis mig, hvordan jeg føjer den til",
    hints: {
      menu: "Vælg “Installer app” eller “Føj til hjemmeskærm” i din browsers menu.",
      macDock: "Vælg Fil → “Føj til Dock” i Safaris menulinje.",
      none: "Denne browser kan ikke installere apps. Prøv Safari på iPhone eller Chrome på Android og computere.",
    },
    installedToast: "Føjet til din hjemmeskærm! 🎉",
  },

  guide: {
    title: "Føj Tokuly til din hjemmeskærm",
    lead: "Tre trin, og Tokuly virker som en app!",
    inApp: {
      title: "Åbn den først i Safari",
      body: "Den kan ikke føjes til inde fra denne app. Vælg “Åbn i Safari” i menuen, eller kopiér linket og indsæt det i Safari.",
      copy: "Kopiér link",
      copied: "Kopieret! Indsæt det i Safari",
      copyFailed: "Kunne ikke kopiere… tryk og hold på adressen for at kopiere den",
    },
    steps: {
      share: {
        title: "Tryk på Del-knappen",
        safari: "Den er i Safaris linje. Hvis du ikke kan se den, så kig inde i “…”.",
        browser: "Den er ved siden af adresselinjen.",
      },
      add: { title: "Vælg “Føj til hjemmeskærm”", body: "Rul ned for at finde den." },
      confirm: { title: "Tryk på “Tilføj” øverst til højre", body: "Og så er Tokuly på din hjemmeskærm!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopiér",
      addToHome: "Føj til hjemmeskærm",
      bookmark: "Føj bogmærke",
      cancel: "Annuller",
      add: "Tilføj",
    },
    done: "Forstået!",
  },

  status: {
    title: "Lige nu",
    install: {
      label: "Installeret",
      yes: "Ja",
      no: "Ikke endnu",
      yesHint: "Du kigger på den installerede app.",
      noHint: "Du kigger på Tokuly i en browser.",
    },
    push: {
      label: "Push-notifikationer",
      on: "Til",
      off: "Fra",
      blocked: "Blokeret",
      unsupported: "Ikke understøttet",
      onHint: "Denne enhed får dine notifikationer, også når Tokuly er lukket.",
      offHint: "Slå dem til for at høre fra dine venner med det samme.",
      blockedHint: "Dine browserindstillinger blokerer notifikationer for dette websted.",
      unsupportedHint: "Denne browser understøtter ikke push-notifikationer.",
      needsInstallHint:
        "På iPhone og iPad virker notifikationer, når Tokuly er på din hjemmeskærm.",
      open: "Åbn notifikationsindstillinger",
    },
    offline: {
      label: "Klar til offline",
      ready: "Klar",
      preparing: "Gør klar",
      unsupported: "Ikke understøttet",
      readyHint:
        "Mister du forbindelsen, tager en venteskærm over og bringer dig tilbage af sig selv.",
      preparingHint: "Næsten klar.",
      unsupportedHint: "Uden forbindelse viser denne browser sin egen fejlside.",
    },
    version: {
      label: "Version",
      latest: "Opdateret",
      update: "Opdatering klar",
      latestHint: "Du kører den nyeste Tokuly.",
      updateHint: "Der er en ny version. En opdatering genindlæser denne skærm.",
      check: "Tjek",
      apply: "Opdater",
      upToDate: "Du kører den nyeste version!",
    },
  },

  storage: {
    title: "Lagerplads",
    lead: "Hvor meget Tokuly gemmer på denne enhed.",
    used: "i brug",
    of: "af de {{quota}}, den må bruge",
    meter: "Lagerplads i brug",
    unknown: "Denne browser fortæller ikke, hvor meget der er i brug.",
    files: "Filer gemt for hurtigere åbning: {{count}}",
    clear: "Ryd offline-data",
    clearTitle: "Ryd offline-data?",
    clearBody:
      "Dette fjerner de filer, der er gemt for hurtigere åbning, og frigør plads. Din konto og dine beskeder bliver. Kun næste start kan tage lidt længere.",
    clearConfirm: "Ryd",
    cleared: "Offline-data ryddet!",
    clearFailed: "Det lykkedes ikke… prøv igen",
  },

  update: {
    toast: "Der er en ny version!",
    reload: "Opdater",
    later: "Senere",
  },

  offline: {
    label: "Du er offline",
  },
} as const;
