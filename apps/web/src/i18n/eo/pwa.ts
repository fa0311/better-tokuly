export default {
  title: "Uzi kiel apon",
  // The row in the settings list that leads here.
  settingsRow: { title: "Uzi kiel apon", hint: "Hejmekrano, eksterrete, stokado" },

  banner: {
    label: "Aldoni al Hejmekrano",
    title: "Aldonu al via Hejmekrano!",
    body: "Malfermiĝas per unu tuŝeto, kun sciigoj",
    inAppBody: "Malfermu ĝin en Safari por aldoni ĝin",
    install: "Aldoni",
    howTo: "Kiel",
    dismiss: "Poste",
  },

  install: {
    installedTitle: "Vi uzas la apon!",
    installedBody: "Malfermu ĝin de la ikono sur via Hejmekrano kiam ajn vi volas.",
    justInstalledTitle: "Aldonita al via Hejmekrano!",
    justInstalledBody: "De nun, malfermu Tokuly de ĝia ikono sur via Hejmekrano.",
    title: "Aldonu Tokuly al via Hejmekrano!",
    perks: {
      fast: "Unu tuŝeto sur la ikono kaj ĝi estas malfermita",
      push: "Sciigoj kiam viaj amikoj faras ion",
      calm: "Restas trankvila ĉe malforta konekto",
    },
    install: "Instali",
    howTo: "Montru al mi kiel aldoni ĝin",
    hints: {
      menu: "Elektu “Instali apon” aŭ “Aldoni al Hejmekrano” el la menuo de via retumilo.",
      macDock: "En la menubreto de Safari, elektu Dosiero → “Aldoni al Dock”.",
      none: "Ĉi tiu retumilo ne povas instali apojn. Provu Safari sur iPhone, aŭ Chrome sur Android kaj komputiloj.",
    },
    installedToast: "Aldonita al via Hejmekrano! 🎉",
  },

  guide: {
    title: "Aldoni Tokuly al via Hejmekrano",
    lead: "Tri paŝoj kaj Tokuly funkcias kiel apo!",
    inApp: {
      title: "Unue, malfermu ĝin en Safari",
      body: "Ĝi ne povas esti aldonita el interne de ĉi tiu apo. Elektu “Malfermi en Safari” el la menuo, aŭ kopiu la ligilon kaj algluu ĝin en Safari.",
      copy: "Kopii ligilon",
      copied: "Kopiita! Algluu ĝin en Safari",
      copyFailed: "Ne eblis kopii… premtenu la adreson por kopii ĝin",
    },
    steps: {
      share: {
        title: "Tuŝetu la butonon Kunhavigi",
        safari: "Ĝi estas en la breto de Safari. Se vi ne vidas ĝin, rigardu en “…”.",
        browser: "Ĝi estas apud la adresbreto.",
      },
      add: { title: "Elektu “Aldoni al Hejmekrano”", body: "Rulumu malsupren por trovi ĝin." },
      confirm: { title: "Tuŝetu “Aldoni” supre dekstre", body: "Kaj Tokuly estas sur via Hejmekrano!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopii",
      addToHome: "Aldoni al Hejmekrano",
      bookmark: "Aldoni legosignon",
      cancel: "Nuligi",
      add: "Aldoni",
    },
    done: "Komprenite!",
  },

  status: {
    title: "Ĝuste nun",
    install: {
      label: "Instalita",
      yes: "Jes",
      no: "Ankoraŭ ne",
      yesHint: "Vi rigardas la instalitan apon.",
      noHint: "Vi rigardas Tokuly en retumilo.",
    },
    push: {
      label: "Puŝsciigoj",
      on: "Ŝaltitaj",
      off: "Malŝaltitaj",
      blocked: "Blokitaj",
      unsupported: "Ne subtenata",
      onHint: "Ĉi tiu aparato ricevas viajn sciigojn eĉ kiam Tokuly estas fermita.",
      offHint: "Ŝaltu ilin por aŭdi pri viaj amikoj tuj.",
      blockedHint: "La agordoj de via retumilo blokas sciigojn por ĉi tiu retejo.",
      unsupportedHint: "Ĉi tiu retumilo ne subtenas puŝsciigojn.",
      needsInstallHint:
        "Sur iPhone kaj iPad, sciigoj funkcias kiam Tokuly estas sur via Hejmekrano.",
      open: "Malfermi agordojn de sciigoj",
    },
    offline: {
      label: "Preta eksterrete",
      ready: "Preta",
      preparing: "Prepariĝas",
      unsupported: "Ne subtenata",
      readyHint:
        "Perdu konekton kaj atendekrano transprenas, poste revenigas vin mem.",
      preparingHint: "Preskaŭ preta.",
      unsupportedHint: "Sen konekto, ĉi tiu retumilo montras sian propran erarpaĝon.",
    },
    version: {
      label: "Versio",
      latest: "Ĝisdata",
      update: "Ĝisdatigo preta",
      latestHint: "Vi estas sur la plej nova Tokuly.",
      updateHint: "Estas nova versio. Ĝisdatigo reŝargas ĉi tiun ekranon.",
      check: "Kontroli",
      apply: "Ĝisdatigi",
      upToDate: "Vi estas sur la plej nova versio!",
    },
  },

  storage: {
    title: "Stokado",
    lead: "Kiom Tokuly konservas sur ĉi tiu aparato.",
    used: "uzata",
    of: "el la {{quota}} kiun ĝi rajtas uzi",
    meter: "Stokado uzata",
    unknown: "Ĉi tiu retumilo ne diras kiom estas uzata.",
    files: "Dosieroj konservitaj por malfermi pli rapide: {{count}}",
    clear: "Viŝi eksterretajn datumojn",
    clearTitle: "Ĉu viŝi eksterretajn datumojn?",
    clearBody:
      "Ĉi tio forigas la dosierojn konservitajn por malfermi pli rapide kaj liberigas spacon. Via konto kaj mesaĝoj restas. Nur la sekva starto eble daŭros iom pli longe.",
    clearConfirm: "Viŝi",
    cleared: "Eksterretaj datumoj viŝitaj!",
    clearFailed: "Tio ne funkciis… provu denove",
  },

  update: {
    toast: "Estas nova versio!",
    reload: "Ĝisdatigi",
    later: "Poste",
  },

  offline: {
    label: "Vi estas eksterrete",
  },
} as const;