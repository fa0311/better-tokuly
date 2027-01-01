export default {
  title: "Fer servir com a app",
  // La fila de la llista de configuració que porta aquí.
  settingsRow: { title: "Fer servir com a app", hint: "Pantalla d'inici, sense connexió, emmagatzematge" },

  banner: {
    label: "Afegeix a la pantalla d'inici",
    title: "Afegeix-la a la pantalla d'inici!",
    body: "S'obre amb un toc i amb notificacions",
    inAppBody: "Obre-la amb Safari per afegir-la",
    install: "Afegeix",
    howTo: "Com",
    dismiss: "Més tard",
  },

  install: {
    installedTitle: "Ja fas servir l'app!",
    installedBody: "Obre-la des de la icona de la pantalla d'inici quan vulguis.",
    justInstalledTitle: "Afegida a la pantalla d'inici!",
    justInstalledBody: "A partir d'ara, obre Tokuly des de la seva icona a la pantalla d'inici.",
    title: "Afegeix Tokuly a la pantalla d'inici!",
    perks: {
      fast: "Un toc a la icona i s'obre",
      push: "Notificacions quan els teus amics fan alguna cosa",
      calm: "Es manté tranquil·la amb una connexió feble",
    },
    install: "Instal·la",
    howTo: "Mostra'm com afegir-la",
    hints: {
      menu: "Tria “Instal·la l'app” o “Afegeix a la pantalla d'inici” al menú del navegador.",
      macDock: "Al menú de Safari, tria Fitxer → “Afegeix al Dock”.",
      none: "Aquest navegador no pot instal·lar apps. Prova Safari a l'iPhone o Chrome a Android i ordinadors.",
    },
    installedToast: "Afegida a la pantalla d'inici! 🎉",
  },

  guide: {
    title: "Afegir Tokuly a la pantalla d'inici",
    lead: "Tres passos i Tokuly funciona com una app!",
    inApp: {
      title: "Primer, obre-la amb Safari",
      body: "No es pot afegir des d'aquesta app. Tria “Obre amb Safari” al menú, o copia l'enllaç i enganxa'l a Safari.",
      copy: "Copia l'enllaç",
      copied: "Copiat! Enganxa'l a Safari",
      copyFailed: "No s'ha pogut copiar… mantén premuda l'adreça per copiar-la",
    },
    steps: {
      share: {
        title: "Toca el botó de compartir",
        safari: "És a la barra de Safari. Si no la veus, mira dins de “…”.",
        browser: "És al costat de la barra d'adreces.",
      },
      add: { title: "Tria “Afegeix a la pantalla d'inici”", body: "Desplaça't cap avall per trobar-la." },
      confirm: { title: "Toca “Afegeix” a la part superior dreta", body: "I Tokuly ja és a la teva pantalla d'inici!" },
    },
    // Etiquetes dins les il·lustracions dels passos, tal com les mostra iOS.
    art: {
      copy: "Copia",
      addToHome: "Afegeix a la pantalla d'inici",
      bookmark: "Afegeix un marcador",
      cancel: "Cancel·la",
      add: "Afegeix",
    },
    done: "Entesos!",
  },

  status: {
    title: "Ara mateix",
    install: {
      label: "Instal·lada",
      yes: "Sí",
      no: "Encara no",
      yesHint: "Estàs veient l'app instal·lada.",
      noHint: "Estàs veient Tokuly en un navegador.",
    },
    push: {
      label: "Notificacions push",
      on: "Activades",
      off: "Desactivades",
      blocked: "Bloquejades",
      unsupported: "No compatibles",
      onHint: "Aquest dispositiu rep les teves notificacions fins i tot amb Tokuly tancada.",
      offHint: "Activa-les per saber al moment què fan els teus amics.",
      blockedHint: "La configuració del navegador bloqueja les notificacions d'aquest lloc.",
      unsupportedHint: "Aquest navegador no és compatible amb les notificacions push.",
      needsInstallHint:
        "A l'iPhone i l'iPad, les notificacions funcionen quan Tokuly és a la pantalla d'inici.",
      open: "Obre la configuració de notificacions",
    },
    offline: {
      label: "A punt per funcionar sense connexió",
      ready: "A punt",
      preparing: "Preparant-se",
      unsupported: "No compatible",
      readyHint:
        "Si perds la connexió, apareix una pantalla d'espera i després et torna a portar automàticament.",
      preparingHint: "Ja està quasi a punt.",
      unsupportedHint: "Sense connexió, aquest navegador mostra la seva pàgina d'error.",
    },
    version: {
      label: "Versió",
      latest: "Al dia",
      update: "Actualització disponible",
      latestHint: "Fas servir la versió més recent de Tokuly.",
      updateHint: "Hi ha una versió nova. En actualitzar es tornarà a carregar aquesta pantalla.",
      check: "Comprova",
      apply: "Actualitza",
      upToDate: "Ja tens la versió més recent!",
    },
  },

  storage: {
    title: "Emmagatzematge",
    lead: "Quantes dades guarda Tokuly en aquest dispositiu.",
    used: "en ús",
    of: "dels {{quota}} que pot fer servir",
    meter: "Emmagatzematge en ús",
    unknown: "Aquest navegador no diu quant s'està fent servir.",
    files: "Fitxers desats per obrir més ràpid: {{count}}",
    clear: "Esborra les dades fora de línia",
    clearTitle: "Esborrar les dades fora de línia?",
    clearBody:
      "Això elimina els fitxers desats per obrir més ràpid i allibera espai. El teu compte i els teus missatges es mantenen. Només el proper inici pot trigar una mica més.",
    clearConfirm: "Esborra",
    cleared: "Dades fora de línia esborrades!",
    clearFailed: "No ha funcionat… torna-ho a provar",
  },

  update: {
    toast: "Hi ha una versió nova!",
    reload: "Actualitza",
    later: "Més tard",
  },

  offline: {
    label: "Estàs sense connexió",
  },
} as const;
