export default {
  title: "Uza kala aplicasaun",
  // The row in the settings list that leads here.
  settingsRow: { title: "Uza kala aplicasaun", hint: "Tela ya inisiu, offline, armazenamentu" },

  banner: {
    label: "Kubandika mu Tela ya Inisiu",
    title: "Kubandika mu Tela yobe ya Inisiu!",
    body: "Izibuka ni bhata imoxi, ni notifikasaun",
    inAppBody: "Zibula mu Safari ni ukubandika",
    install: "Kubandika",
    howTo: "Kwi",
    dismiss: "Ku diaka",
  },

  install: {
    installedTitle: "Obe waza aplikasaun!",
    installedBody: "Zibula mu iconi ya Tela yobe ya Inisiu ntangu yoswe ni ujusta.",
    justInstalledTitle: "Yabandikwa mu Tela yobe ya Inisiu!",
    justInstalledBody: "Kufuma kala-kala, zibula Tokuly mu iconi wê mu Tela yobe ya Inisiu.",
    title: "Kubandika Tokuly mu Tela yobe ya Inisiu!",
    perks: {
      fast: "Bhata imoxi mu iconi, ni izibuka",
      push: "Notifikasaun kyoso akamba obe ala ni kima",
      calm: "Ka ihangala ni conexaun yakôngo",
    },
    install: "Instala",
    howTo: "Monesa kwi ukubandika",
    hints: {
      menu: "Sola “Instala aplicasaun” ni “Kubandika mu Tela ya Inisiu” mu menú ya browser yobe.",
      macDock: "Mu barra ya menú ya Safari, sola File → “Kubandika mu Dock”.",
      none: "Browser kiki ka kubhanda instalasaun. Jinga Safari mu iPhone, ni Chrome mu Android ni komputador.",
    },
    installedToast: "Yabandikwa mu Tela yobe ya Inisiu! 🎉",
  },

  guide: {
    title: "Kubandika Tokuly mu Tela yobe ya Inisiu",
    lead: "Hatatu ni Tokuly ubhanga kala aplicasaun!",
    inApp: {
      title: "Ya kubhita, zibula mu Safari",
      body: "Ka kubandika kufuma mu aplicasaun kiki. Sola “Zibula mu Safari” mu menú, ni ukopia link ni uhiya mu Safari.",
      copy: "Kukopia link",
      copied: "Yakopia! Hiya mu Safari",
      copyFailed: "Kana wakopia… kwata aderesu ni ukopia",
    },
    steps: {
      share: {
        title: "Bhata butão ya Kukwata",
        safari: "Yala mu barra ya Safari. Se kana kumonika, tala mu “…”.",
        browser: "Yala pene ni barra ya aderesu.",
      },
      add: { title: "Sola “Kubandika mu Tela ya Inisiu”", body: "Lungisa ku xí ni uyi kumona." },
      confirm: { title: "Bhata “Kubandika” ku iulu ya kulia", body: "Ni Tokuly wala mu Tela yobe ya Inisiu!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kukopia",
      addToHome: "Kubandika mu Tela ya Inisiu",
      bookmark: "Kubandika marca-pájina",
      cancel: "Kubhena",
      add: "Kubandika",
    },
    done: "Yazaba!",
  },

  status: {
    title: "Kala-kala",
    install: {
      label: "Yainstalwa",
      yes: "Ki",
      no: "Kana ainda",
      yesHint: "Obe wamona aplicasaun yainstalwa.",
      noHint: "Obe wamona Tokuly mu browser.",
    },
    push: {
      label: "Notifikasaun push",
      on: "Zibuka",
      off: "Zibikwa",
      blocked: "Yazibikwa",
      unsupported: "Kana ni suporti",
      onHint: "Aparelhu kiki utambula notifikasaun yobe ni Tokuly izibikwa.",
      offHint: "Zibuka ni uzaba novidade ya akamba obe lelu.",
      blockedHint: "Configuraun ya browser yobe izibika notifikasaun ya pájina kiki.",
      unsupportedHint: "Browser kiki kana ni suporti ya notifikasaun push.",
      needsInstallHint:
        "Mu iPhone ni iPad, notifikasaun isala ni Tokuly mu Tela yobe ya Inisiu.",
      open: "Zibula configuraun ya notifikasaun",
    },
    offline: {
      label: "Preparedu offline",
      ready: "Preparedu",
      preparing: "Ina kuprepara",
      unsupported: "Kana ni suporti",
      readyHint:
        "Se conexaun yamana, tela ya kukala iya kutula, ni ivutukisa obe mwene.",
      preparingHint: "Pene ni preparu.",
      unsupportedHint: "Ni kana conexaun, browser kiki ukumonisa pájina yê ya erro.",
    },
    version: {
      label: "Versaun",
      latest: "Ya lelu",
      update: "Atualizaun yala",
      latestHint: "Obe wala ni Tokuly ya novu.",
      updateHint: "Wala ni versaun novu. Kwatualiza kukarrega tela kiki diaka.",
      check: "Kurimina",
      apply: "Kwatualiza",
      upToDate: "Obe wala ni versaun ya novu!",
    },
  },

  storage: {
    title: "Armazenamentu",
    lead: "Ni kibala kyá Tokuly ubheka mu aparelhu kiki.",
    used: "mu uzu",
    of: "ya {{quota}} ni ujá kusaka",
    meter: "Armazenamentu mu uzu",
    unknown: "Browser kiki kana kuzuela ni kibala kyá kala mu uzu.",
    files: "Arquivu yabhekwa ni izibuka luvu: {{count}}",
    clear: "Kufuta dadu ya offline",
    clearTitle: "Kufuta dadu ya offline?",
    clearBody:
      "Kiki kubtula arquivu yabhekwa ni izibuka luvu, ni kuvunji spasu. Konta ni mensajen yobe asala. Ngó kubhita ku diaka kukala ni ntangu fiu.",
    clearConfirm: "Kufuta",
    cleared: "Dadu ya offline yafutwa!",
    clearFailed: "Kiki kana kubhanga… jinga diaka",
  },

  update: {
    toast: "Wala ni versaun novu!",
    reload: "Kwatualiza",
    later: "Ku diaka",
  },

  offline: {
    label: "Obe wala offline",
  },
} as const;