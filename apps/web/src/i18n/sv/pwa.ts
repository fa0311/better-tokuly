export default {
  title: "Använd som app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Använd som app", hint: "Startskärm, offline, lagring" },

  banner: {
    label: "Lägg till på startskärmen",
    title: "Lägg till på startskärmen!",
    body: "Öppnas med ett tryck, med aviseringar",
    inAppBody: "Öppna den i Safari för att lägga till den",
    install: "Lägg till",
    howTo: "Hur",
    dismiss: "Senare",
  },

  install: {
    installedTitle: "Du använder appen!",
    installedBody: "Öppna den från ikonen på startskärmen när du vill.",
    justInstalledTitle: "Tillagd på startskärmen!",
    justInstalledBody: "Från nu öppnar du Tokuly från ikonen på startskärmen.",
    title: "Lägg till Tokuly på startskärmen!",
    perks: {
      fast: "Ett tryck på ikonen så är den öppen",
      push: "Aviseringar när dina vänner gör något",
      calm: "Förblir lugn även med svag uppkoppling",
    },
    install: "Installera",
    howTo: "Visa mig hur jag lägger till den",
    hints: {
      menu: "Välj ”Installera app” eller ”Lägg till på startskärmen” i webbläsarens meny.",
      macDock: "I Safaris menyrad väljer du Arkiv → ”Lägg till i Dock”.",
      none: "Den här webbläsaren kan inte installera appar. Prova Safari på iPhone eller Chrome på Android och datorer.",
    },
    installedToast: "Tillagd på startskärmen! 🎉",
  },

  guide: {
    title: "Lägg till Tokuly på startskärmen",
    lead: "Tre steg så fungerar Tokuly som en app!",
    inApp: {
      title: "Öppna den i Safari först",
      body: "Den kan inte läggas till inifrån den här appen. Välj ”Öppna i Safari” i menyn, eller kopiera länken och klistra in den i Safari.",
      copy: "Kopiera länk",
      copied: "Kopierat! Klistra in den i Safari",
      copyFailed: "Kunde inte kopiera… tryck länge på adressen för att kopiera den",
    },
    steps: {
      share: {
        title: "Tryck på dela-knappen",
        safari: "Den finns i Safaris fält. Om du inte ser den, titta under ”…”.",
        browser: "Den finns bredvid adressfältet.",
      },
      add: { title: "Välj ”Lägg till på startskärmen”", body: "Scrolla ner för att hitta den." },
      confirm: { title: "Tryck på ”Lägg till” uppe till höger", body: "Nu ligger Tokuly på startskärmen!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopiera",
      addToHome: "Lägg till på startskärmen",
      bookmark: "Lägg till bokmärke",
      cancel: "Avbryt",
      add: "Lägg till",
    },
    done: "Klart!",
  },

  status: {
    title: "Just nu",
    install: {
      label: "Installerad",
      yes: "Ja",
      no: "Inte än",
      yesHint: "Du tittar på den installerade appen.",
      noHint: "Du tittar på Tokuly i en webbläsare.",
    },
    push: {
      label: "Pushaviseringar",
      on: "På",
      off: "Av",
      blocked: "Blockerade",
      unsupported: "Stöds inte",
      onHint: "Den här enheten får dina aviseringar även när Tokuly är stängd.",
      offHint: "Slå på dem för att höra av dina vänner direkt.",
      blockedHint: "Webbläsarens inställningar blockerar aviseringar för den här webbplatsen.",
      unsupportedHint: "Den här webbläsaren stöder inte pushaviseringar.",
      needsInstallHint:
        "På iPhone och iPad fungerar aviseringar när Tokuly ligger på startskärmen.",
      open: "Öppna aviseringsinställningar",
    },
    offline: {
      label: "Redo offline",
      ready: "Redo",
      preparing: "Förbereder",
      unsupported: "Stöds inte",
      readyHint:
        "Tappar du uppkopplingen tar en vänteskärm över och sedan kommer du tillbaka av dig själv.",
      preparingHint: "Nästan redo.",
      unsupportedHint: "Utan uppkoppling visar den här webbläsaren sin egen felssida.",
    },
    version: {
      label: "Version",
      latest: "Uppdaterad",
      update: "Uppdatering finns",
      latestHint: "Du använder den senaste Tokuly.",
      updateHint: "Det finns en ny version. Uppdateringen laddar om den här skärmen.",
      check: "Kontrollera",
      apply: "Uppdatera",
      upToDate: "Du använder den senaste versionen!",
    },
  },

  storage: {
    title: "Lagring",
    lead: "Hur mycket Tokuly sparar på den här enheten.",
    used: "används",
    of: "av {{quota}} som den får använda",
    meter: "Använt lagringsutrymme",
    unknown: "Den här webbläsaren anger inte hur mycket som används.",
    files: "Filer sparade för snabbare öppning: {{count}}",
    clear: "Rensa offlinedata",
    clearTitle: "Rensa offlinedata?",
    clearBody:
      "Detta tar bort filerna som sparats för snabbare öppning och frigör utrymme. Ditt konto och dina meddelanden finns kvar. Bara nästa start kan ta lite längre tid.",
    clearConfirm: "Rensa",
    cleared: "Offlinedata rensade!",
    clearFailed: "Det fungerade inte… försök igen",
  },

  update: {
    toast: "Det finns en ny version!",
    reload: "Uppdatera",
    later: "Senare",
  },

  offline: {
    label: "Du är offline",
  },
} as const;
