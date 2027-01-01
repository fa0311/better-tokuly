export default {
  title: "Itilize kòm yon aplikasyon",
  // The row in the settings list that leads here.
  settingsRow: { title: "Itilize kòm yon aplikasyon", hint: "Ekran kay, offline, depo" },

  banner: {
    label: "Ajoute sou Ekran Kay la",
    title: "Ajoute l sou Ekran Kay ou a!",
    body: "Louvri ak yon sèl tape, ak notifikasyon",
    inAppBody: "Louvri l nan Safari pou ajoute l",
    install: "Ajoute",
    howTo: "Kijan",
    dismiss: "Pita",
  },

  install: {
    installedTitle: "W ap itilize aplikasyon an!",
    installedBody: "Louvri l nan ikòn ki sou Ekran Kay ou a nenpòt ki lè.",
    justInstalledTitle: "Ajoute sou Ekran Kay ou a!",
    justInstalledBody: "Kounye a, louvri Tokuly nan ikòn li ki sou Ekran Kay ou a.",
    title: "Ajoute Tokuly sou Ekran Kay ou a!",
    perks: {
      fast: "Yon sèl tape sou ikòn nan epi l louvri",
      push: "Notifikasyon lè zanmi ou yo ap fè yon bagay",
      calm: "Rete kalm menm lè koneksyon an fèb",
    },
    install: "Enstale",
    howTo: "Montre m kijan pou ajoute l",
    hints: {
      menu: "Chwazi “Enstale aplikasyon” oswa “Ajoute sou ekran kay la” nan meni navigatè ou a.",
      macDock: "Nan ba meni Safari a, chwazi Fichye → “Ajoute nan Dock”.",
      none: "Navigatè sa a pa ka enstale aplikasyon. Eseye Safari sou iPhone, oswa Chrome sou Android ak òdinatè.",
    },
    installedToast: "Ajoute sou Ekran Kay ou a! 🎉",
  },

  guide: {
    title: "Ajoute Tokuly sou Ekran Kay ou a",
    lead: "Twa etap epi Tokuly mache tankou yon aplikasyon!",
    inApp: {
      title: "Premyèman, louvri l nan Safari",
      body: "Yo pa ka ajoute l soti andedan aplikasyon sa a. Chwazi “Louvri nan Safari” nan meni an, oswa kopye lyen an epi kole l nan Safari.",
      copy: "Kopye lyen",
      copied: "Kopye! Kole l nan Safari",
      copyFailed: "Pa t ka kopye… peze epi kenbe adrès la pou kopye l",
    },
    steps: {
      share: {
        title: "Tape bouton Pataje a",
        safari: "Li nan ba Safari a. Si ou pa wè l, gade andedan “…”.",
        browser: "Li bò ba adrès la.",
      },
      add: { title: "Chwazi “Ajoute sou Ekran Kay la”", body: "Desann pou jwenn li." },
      confirm: { title: "Tape “Ajoute” anlè adwat", body: "Epi Tokuly sou Ekran Kay ou a!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopye",
      addToHome: "Ajoute sou Ekran Kay la",
      bookmark: "Ajoute Makèpaj",
      cancel: "Anile",
      add: "Ajoute",
    },
    done: "Mwen konprann!",
  },

  status: {
    title: "Kounye a",
    install: {
      label: "Enstale",
      yes: "Wi",
      no: "Pa ankò",
      yesHint: "W ap wè aplikasyon ki enstale a.",
      noHint: "W ap wè Tokuly nan yon navigatè.",
    },
    push: {
      label: "Notifikasyon pouse",
      on: "Limen",
      off: "Etenn",
      blocked: "Bloke",
      unsupported: "Pa sipòte",
      onHint: "Aparèy sa a resevwa notifikasyon ou yo menm lè Tokuly fèmen.",
      offHint: "Limen yo pou resevwa nouvèl zanmi ou yo imedyatman.",
      blockedHint: "Paramèt navigatè ou an bloke notifikasyon pou sit sa a.",
      unsupportedHint: "Navigatè sa a pa sipòte notifikasyon pouse.",
      needsInstallHint:
        "Sou iPhone ak iPad, notifikasyon yo mache yon fwa Tokuly sou Ekran Kay ou a.",
      open: "Louvri paramèt notifikasyon yo",
    },
    offline: {
      label: "Pare pou offline",
      ready: "Pare",
      preparing: "Ap prepare",
      unsupported: "Pa sipòte",
      readyHint:
        "Si ou pèdi koneksyon an, yon ekran ap tann pran plas la, epi li mennen ou tounen otomatikman.",
      preparingHint: "Prèske pare.",
      unsupportedHint: "San koneksyon, navigatè sa a montre pwòp paj erè li a.",
    },
    version: {
      label: "Vèsyon",
      latest: "Dènye",
      update: "Mizajou disponib",
      latestHint: "W ap sèvi ak Tokuly ki pi resan an.",
      updateHint: "Gen yon nouvo vèsyon. Mizajou a pral rechaje ekran sa a.",
      check: "Tcheke",
      apply: "Mizajou",
      upToDate: "W ap sèvi ak vèsyon ki pi resan an!",
    },
  },

  storage: {
    title: "Depo",
    lead: "Konbyen Tokuly sove sou aparèy sa a.",
    used: "an itilizasyon",
    of: "sou {{quota}} li ka itilize",
    meter: "Depo an itilizasyon",
    unknown: "Navigatè sa a pa di konbyen ki an itilizasyon.",
    files: "Fichiye sove pou louvri pi vit: {{count}}",
    clear: "Efase done offline yo",
    clearTitle: "Efase done offline yo?",
    clearBody:
      "Sa a efase fichiye ki sove pou louvri pi vit yo epi li libere espas. Kont ou ak mesaj ou yo rete. Se sèlman pwochen ouvèti a ki ka pran yon ti tan ankò.",
    clearConfirm: "Efase",
    cleared: "Done offline yo efase!",
    clearFailed: "Sa pa t mache… eseye ankò",
  },

  update: {
    toast: "Gen yon nouvo vèsyon!",
    reload: "Mizajou",
    later: "Pita",
  },

  offline: {
    label: "Ou offline",
  },
} as const;
