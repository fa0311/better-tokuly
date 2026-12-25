export default {
  title: "Používat jako aplikaci",
  // The row in the settings list that leads here.
  settingsRow: { title: "Používat jako aplikaci", hint: "Domovská obrazovka, offline, úložiště" },

  banner: {
    label: "Přidat na domovskou obrazovku",
    title: "Přidejte si to na domovskou obrazovku!",
    body: "Otevře se jedním ťuknutím, s oznámeními",
    inAppBody: "Otevřete to v Safari a přidejte",
    install: "Přidat",
    howTo: "Jak",
    dismiss: "Později",
  },

  install: {
    installedTitle: "Používáte aplikaci!",
    installedBody: "Otevřete ji kdykoli z ikony na domovské obrazovce.",
    justInstalledTitle: "Přidáno na domovskou obrazovku!",
    justInstalledBody: "Od teď otevírejte Tokuly z ikony na domovské obrazovce.",
    title: "Přidejte Tokuly na domovskou obrazovku!",
    perks: {
      fast: "Jedno ťuknutí na ikonu a je otevřená",
      push: "Oznámení, když vaši přátelé něco chystají",
      calm: "Zůstává klidná i při slabém připojení",
    },
    install: "Nainstalovat",
    howTo: "Ukažte mi, jak ji přidat",
    hints: {
      menu: "V nabídce prohlížeče vyberte „Nainstalovat aplikaci“ nebo „Přidat na domovskou obrazovku“.",
      macDock: "V liště nabídek Safari vyberte Soubor → „Přidat do Docku“.",
      none: "Tento prohlížeč nedokáže instalovat aplikace. Zkuste Safari na iPhone nebo Chrome na Androidu a počítačích.",
    },
    installedToast: "Přidáno na domovskou obrazovku! 🎉",
  },

  guide: {
    title: "Přidání Tokuly na domovskou obrazovku",
    lead: "Tři kroky a Tokuly funguje jako aplikace!",
    inApp: {
      title: "Nejprve to otevřete v Safari",
      body: "Odtud to přidat nelze. Vyberte „Otevřít v Safari“ z nabídky, nebo zkopírujte odkaz a vložte ho do Safari.",
      copy: "Kopírovat odkaz",
      copied: "Zkopírováno! Vložte to do Safari",
      copyFailed: "Nepodařilo se zkopírovat… podržte adresu a zkopírujte ji",
    },
    steps: {
      share: {
        title: "Ťukněte na tlačítko Sdílet",
        safari: "Je v liště Safari. Pokud ho nevidíte, podívejte se dovnitř „…“.",
        browser: "Je vedle adresního řádku.",
      },
      add: { title: "Vyberte „Přidat na domovskou obrazovku“", body: "Posuňte se dolů, abyste to našli." },
      confirm: { title: "Ťukněte na „Přidat“ vpravo nahoře", body: "A Tokuly je na vaší domovské obrazovce!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopírovat",
      addToHome: "Přidat na domovskou obrazovku",
      bookmark: "Přidat záložku",
      cancel: "Zrušit",
      add: "Přidat",
    },
    done: "Rozumím!",
  },

  status: {
    title: "Právě teď",
    install: {
      label: "Nainstalováno",
      yes: "Ano",
      no: "Zatím ne",
      yesHint: "Právě se díváte na nainstalovanou aplikaci.",
      noHint: "Právě používáte Tokuly v prohlížeči.",
    },
    push: {
      label: "Push oznámení",
      on: "Zapnutá",
      off: "Vypnutá",
      blocked: "Blokovaná",
      unsupported: "Nepodporována",
      onHint: "Toto zařízení dostává vaše oznámení i když je Tokuly zavřená.",
      offHint: "Zapněte si je a dozvíte se o zprávách od přátel hned.",
      blockedHint: "Nastavení vašeho prohlížeče blokuje oznámení pro tento web.",
      unsupportedHint: "Tento prohlížeč nepodporuje push oznámení.",
      needsInstallHint:
        "Na iPhone a iPad fungují oznámení, až když je Tokuly na domovské obrazovce.",
      open: "Otevřít nastavení oznámení",
    },
    offline: {
      label: "Připraveno k offline použití",
      ready: "Připraveno",
      preparing: "Připravuje se",
      unsupported: "Nepodporováno",
      readyHint:
        "Když ztratíte připojení, objeví se čekací obrazovka a po obnovení vás automaticky vrátí zpět.",
      preparingHint: "Už to bude.",
      unsupportedHint: "Bez připojení zobrazí tento prohlížeč vlastní chybovou stránku.",
    },
    version: {
      label: "Verze",
      latest: "Aktuální",
      update: "Aktualizace je připravena",
      latestHint: "Používáte nejnovější Tokuly.",
      updateHint: "Je k dispozici nová verze. Aktualizace znovu načte tuto obrazovku.",
      check: "Zkontrolovat",
      apply: "Aktualizovat",
      upToDate: "Máte nejnovější verzi!",
    },
  },

  storage: {
    title: "Úložiště",
    lead: "Kolik Tokuly uchovává v tomto zařízení.",
    used: "používá se",
    of: "z {{quota}}, které může použít",
    meter: "Využité úložiště",
    unknown: "Tento prohlížeč neuvádí, kolik se používá.",
    files: "Soubory uložené pro rychlejší otevření: {{count}}",
    clear: "Vymazat offline data",
    clearTitle: "Vymazat offline data?",
    clearBody:
      "Tím odstraníte soubory uložené pro rychlejší otevření a uvolníte místo. Váš účet a zprávy zůstanou. Jen při příštím spuštění to může trvat o trochu déle.",
    clearConfirm: "Vymazat",
    cleared: "Offline data vymazána!",
    clearFailed: "Nepodařilo se to… zkuste to znovu",
  },

  update: {
    toast: "Je k dispozici nová verze!",
    reload: "Aktualizovat",
    later: "Později",
  },

  offline: {
    label: "Jste offline",
  },
} as const;
