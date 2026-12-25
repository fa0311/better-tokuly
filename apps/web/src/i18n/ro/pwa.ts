export default {
  title: "Folosește ca aplicație",
  // The row in the settings list that leads here.
  settingsRow: { title: "Folosește ca aplicație", hint: "Ecran principal, offline, stocare" },

  banner: {
    label: "Adaugă pe ecranul principal",
    title: "Adaugă pe ecranul principal!",
    body: "Se deschide dintr-o atingere, cu notificări",
    inAppBody: "Deschide-o în Safari ca să o poți adăuga",
    install: "Adaugă",
    howTo: "Cum",
    dismiss: "Mai târziu",
  },

  install: {
    installedTitle: "Folosești aplicația!",
    installedBody: "Deschide-o de pe iconița de pe ecranul principal, când vrei.",
    justInstalledTitle: "Adăugată pe ecranul principal!",
    justInstalledBody: "De acum, deschide Tokuly de pe iconița lui de pe ecranul principal.",
    title: "Adaugă Tokuly pe ecranul principal!",
    perks: {
      fast: "O atingere pe iconiță și e deschisă",
      push: "Notificări când prietenii tăi fac ceva",
      calm: "Rămâne stabilă și la o conexiune slabă",
    },
    install: "Instalează",
    howTo: "Arată-mi cum se adaugă",
    hints: {
      menu: 'Alege „Instalează aplicația” sau „Adaugă pe ecranul principal” din meniul browserului.',
      macDock: 'În bara de meniu a Safari, alege Fișier → „Adaugă în Dock”.',
      none: "Acest browser nu poate instala aplicații. Încearcă Safari pe iPhone sau Chrome pe Android și pe calculator.",
    },
    installedToast: "Adăugată pe ecranul principal! 🎉",
  },

  guide: {
    title: "Adăugarea Tokuly pe ecranul principal",
    lead: "Trei pași și Tokuly funcționează ca o aplicație!",
    inApp: {
      title: "Mai întâi, deschide-o în Safari",
      body: "Nu poate fi adăugată din interiorul acestei aplicații. Alege „Deschide în Safari” din meniu sau copiază linkul și lipește-l în Safari.",
      copy: "Copiază linkul",
      copied: "Copiat! Lipește-l în Safari",
      copyFailed: "Nu s-a putut copia… apasă lung pe adresă ca să o copiezi",
    },
    steps: {
      share: {
        title: "Atinge butonul de distribuire",
        safari: "Este în bara lui Safari. Dacă nu o vezi, caută în „…”.",
        browser: "Este lângă bara de adresă.",
      },
      add: { title: 'Alege „Adaugă pe ecranul principal”', body: "Derulează în jos ca să o găsești." },
      confirm: { title: 'Atinge „Adaugă” în dreapta sus', body: "Și Tokuly este pe ecranul tău principal!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Copiază",
      addToHome: "Adaugă pe ecranul principal",
      bookmark: "Adaugă marcaj",
      cancel: "Anulează",
      add: "Adaugă",
    },
    done: "Am înțeles!",
  },

  status: {
    title: "Chiar acum",
    install: {
      label: "Instalată",
      yes: "Da",
      no: "Nu încă",
      yesHint: "Te uiți la aplicația instalată.",
      noHint: "Te uiți la Tokuly într-un browser.",
    },
    push: {
      label: "Notificări push",
      on: "Activat",
      off: "Dezactivat",
      blocked: "Blocat",
      unsupported: "Nesuportat",
      onHint: "Acest dispozitiv primește notificările tale chiar și când Tokuly este închis.",
      offHint: "Activează-le pentru a afla imediat de la prietenii tăi.",
      blockedHint: "Setările browserului blochează notificările pentru acest site.",
      unsupportedHint: "Acest browser nu suportă notificări push.",
      needsInstallHint:
        "Pe iPhone și iPad, notificările funcționează după ce Tokuly este pe ecranul principal.",
      open: "Deschide setările de notificare",
    },
    offline: {
      label: "Pregătită pentru offline",
      ready: "Pregătită",
      preparing: "Se pregătește",
      unsupported: "Nesuportat",
      readyHint:
        "Dacă pierzi conexiunea, apare un ecran de așteptare care te aduce înapoi automat.",
      preparingHint: "Aproape gata.",
      unsupportedHint: "Fără conexiune, acest browser arată propria pagină de eroare.",
    },
    version: {
      label: "Versiune",
      latest: "Actualizată",
      update: "Actualizare disponibilă",
      latestHint: "Folosești cea mai nouă versiune Tokuly.",
      updateHint: "Există o versiune nouă. Actualizarea reîncarcă acest ecran.",
      check: "Verifică",
      apply: "Actualizează",
      upToDate: "Folosești ultima versiune!",
    },
  },

  storage: {
    title: "Stocare",
    lead: "Cât păstrează Tokuly pe acest dispozitiv.",
    used: "în uz",
    of: "din {{quota}} cât poate folosi",
    meter: "Spațiu folosit",
    unknown: "Acest browser nu spune cât este în uz.",
    files: "Fișiere salvate pentru deschidere mai rapidă: {{count}}",
    clear: "Șterge datele offline",
    clearTitle: "Ștergi datele offline?",
    clearBody:
      "Asta elimină fișierele salvate pentru deschidere mai rapidă și eliberează spațiu. Contul și mesajele tale rămân. Doar prima pornire poate dura puțin mai mult.",
    clearConfirm: "Șterge",
    cleared: "Datele offline au fost șterse!",
    clearFailed: "Nu a mers… încearcă din nou",
  },

  update: {
    toast: "Există o versiune nouă!",
    reload: "Actualizează",
    later: "Mai târziu",
  },

  offline: {
    label: "Ești offline",
  },
} as const;
