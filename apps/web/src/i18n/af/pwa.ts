export default {
  title: "Gebruik as 'n app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Gebruik as 'n app", hint: "Tuisskerm, vanlyn, berging" },

  banner: {
    label: "Voeg by tuisskerm",
    title: "Voeg by jou tuisskerm!",
    body: "Maak oop met 'n tik, met kennisgewings",
    inAppBody: "Maak dit in Safari oop om dit by te voeg",
    install: "Voeg by",
    howTo: "Hoe",
    dismiss: "Later",
  },

  install: {
    installedTitle: "Jy gebruik die app!",
    installedBody: "Maak dit oop vanaf die ikoon op jou tuisskerm wanneer jy wil.",
    justInstalledTitle: "By jou tuisskerm gevoeg!",
    justInstalledBody: "Maak Tokuly voortaan oop vanaf sy ikoon op jou tuisskerm.",
    title: "Voeg Tokuly by jou tuisskerm!",
    perks: {
      fast: "Een tik op die ikoon en dit is oop",
      push: "Kennisgewings wanneer jou vriende iets doen",
      calm: "Bly kalm op 'n swak verbinding",
    },
    install: "Installeer",
    howTo: "Wys my hoe om dit by te voeg",
    hints: {
      menu: "Kies “Installeer app” of “Voeg by tuisskerm” uit jou blaaier se kieslys.",
      macDock: "Kies Lêer → “Voeg by Dock” in Safari se kieslysbalk.",
      none: "Hierdie blaaier kan nie apps installeer nie. Probeer Safari op iPhone, of Chrome op Android en rekenaars.",
    },
    installedToast: "By jou tuisskerm gevoeg! 🎉",
  },

  guide: {
    title: "Voeg Tokuly by jou tuisskerm",
    lead: "Drie stappe en Tokuly werk soos 'n app!",
    inApp: {
      title: "Maak dit eers in Safari oop",
      body: "Dit kan nie van binne hierdie app bygevoeg word nie. Kies “Maak in Safari oop” uit die kieslys, of kopieer die skakel en plak dit in Safari.",
      copy: "Kopieer skakel",
      copied: "Gekopieer! Plak dit in Safari",
      copyFailed: "Kon nie kopieer nie… druk en hou die adres om dit te kopieer",
    },
    steps: {
      share: {
        title: "Tik die Deel-knoppie",
        safari: "Dit is in Safari se balk. As jy dit nie sien nie, kyk binne “…”.",
        browser: "Dit is langs die adresbalk.",
      },
      add: { title: "Kies “Voeg by tuisskerm”", body: "Blaai af om dit te vind." },
      confirm: { title: "Tik “Voeg by” regs bo", body: "En Tokuly is op jou tuisskerm!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopieer",
      addToHome: "Voeg by tuisskerm",
      bookmark: "Voeg boekmerk by",
      cancel: "Kanselleer",
      add: "Voeg by",
    },
    done: "Verstaan!",
  },

  status: {
    title: "Op die oomblik",
    install: {
      label: "Geïnstalleer",
      yes: "Ja",
      no: "Nog nie",
      yesHint: "Jy kyk na die geïnstalleerde app.",
      noHint: "Jy kyk na Tokuly in 'n blaaier.",
    },
    push: {
      label: "Stootkennisgewings",
      on: "Aan",
      off: "Af",
      blocked: "Geblokkeer",
      unsupported: "Nie ondersteun nie",
      onHint: "Hierdie toestel ontvang jou kennisgewings selfs wanneer Tokuly gesluit is.",
      offHint: "Skakel dit aan om dadelik van jou vriende te hoor.",
      blockedHint: "Jou blaaier se instellings blokkeer kennisgewings vir hierdie webwerf.",
      unsupportedHint: "Hierdie blaaier ondersteun nie stootkennisgewings nie.",
      needsInstallHint:
        "Op iPhone en iPad werk kennisgewings sodra Tokuly op jou tuisskerm is.",
      open: "Maak kennisgewinginstellings oop",
    },
    offline: {
      label: "Gereed vir vanlyn",
      ready: "Gereed",
      preparing: "Maak gereed",
      unsupported: "Nie ondersteun nie",
      readyHint:
        "As jou verbinding wegval, neem 'n wagskerm oor en bring jou dan vanself terug.",
      preparingHint: "Amper gereed.",
      unsupportedHint: "Sonder 'n verbinding wys hierdie blaaier sy eie foutbladsy.",
    },
    version: {
      label: "Weergawe",
      latest: "Op datum",
      update: "Opdatering gereed",
      latestHint: "Jy gebruik die nuutste Tokuly.",
      updateHint: "Daar is 'n nuwe weergawe. Opdatering herlaai hierdie skerm.",
      check: "Kontroleer",
      apply: "Werk by",
      upToDate: "Jy gebruik die nuutste weergawe!",
    },
  },

  storage: {
    title: "Berging",
    lead: "Hoeveel Tokuly op hierdie toestel hou.",
    used: "in gebruik",
    of: "van die {{quota}} wat dit mag gebruik",
    meter: "Berging in gebruik",
    unknown: "Hierdie blaaier sê nie hoeveel in gebruik is nie.",
    files: "Lêers gestoor om vinniger oop te maak: {{count}}",
    clear: "Vee vanlyndata uit",
    clearTitle: "Vee vanlyndata uit?",
    clearBody:
      "Dit verwyder die lêers wat gestoor is om vinniger oop te maak en maak ruimte vry. Jou rekening en boodskappe bly. Net die volgende aanskakeling kan 'n bietjie langer neem.",
    clearConfirm: "Vee uit",
    cleared: "Vanlyndata uitgevee!",
    clearFailed: "Dit het nie gewerk nie… probeer weer",
  },

  update: {
    toast: "Daar is 'n nuwe weergawe!",
    reload: "Werk by",
    later: "Later",
  },

  offline: {
    label: "Jy is vanlyn",
  },
} as const;
