export default {
  title: "Ukusebenzisa njenge-app",
  // The row in the settings list that leads here.
  settingsRow: { title: "Ukusebenzisa njenge-app", hint: "Isikrini sasekhaya, ngaphandle kwe-intanethi, ugcino" },

  banner: {
    label: "Yongeza kwisikrini sasekhaya",
    title: "Yongeza kwisikrini sasekhaya!",
    body: "Iyavuleka ngokucofa, inezaziso",
    inAppBody: "Yivule eSafari ukuze uyongeze",
    install: "Yongeza",
    howTo: "Njani",
    dismiss: "Kamva",
  },

  install: {
    installedTitle: "Usebenzisa i-app!",
    installedBody: "Yivule kwisithonjana esisesikrinini sasekhaya nanini na ufuna.",
    justInstalledTitle: "Yongeziwe kwisikrini sasekhaya!",
    justInstalledBody: "Ukususela ngoku, vula iTokuly kwisithonjana sayo esisesikrinini sasekhaya.",
    title: "Yongeza iTokuly kwisikrini sasekhaya!",
    perks: {
      fast: "Ukucofa kube kanye kwisithonjana, iyavuleka",
      push: "Izaziso xa abahlobo bakho benza into",
      calm: "Ihlala izolile noqhagamshelwano olubuthathaka",
    },
    install: "Faka",
    howTo: "Ndibonise indlela yokuyongeza",
    hints: {
      menu: "Khetha “Faka i-app” okanye “Yongeza kwisikrini sasekhaya” kwimenyu yesikhangeli sakho.",
      macDock: "Kwimenyu yeSafari, khetha Ifayile → “Yongeza kwiDock”.",
      none: "Esi sikhangeli asikwazi ukufaka ii-apps. Zama iSafari kwi-iPhone, okanye iChrome kwi-Android nakwiikhompyutha.",
    },
    installedToast: "Yongeziwe kwisikrini sasekhaya! 🎉",
  },

  guide: {
    title: "Ukongeza iTokuly kwisikrini sasekhaya",
    lead: "Amanyathelo amathathu kwaye iTokuly isebenza njenge-app!",
    inApp: {
      title: "Okokuqala, yivule eSafari",
      body: "Ayinakongezwa ngaphakathi kule app. Khetha “Vula eSafari” kwimenyu, okanye ukhuphele ikhonkco ulincamathelise eSafari.",
      copy: "Khuphela ikhonkco",
      copied: "Kukhutshelwe! Lincamathelise eSafari",
      copyFailed: "Akukhutshelwanga… bamba idilesi ukuze uyikhuphele",
    },
    steps: {
      share: {
        title: "Cofa iqhosha lokwabelana",
        safari: "Likwibha yeSafari. Ukuba awuliboni, jonga phantsi ko “…”.",
        browser: "Lisecaleni lebha yedilesi.",
      },
      add: { title: "Khetha “Yongeza kwisikrini sasekhaya”", body: "Skrola ezantsi ukuze uyifumane." },
      confirm: { title: "Cofa “Yongeza” kwikona ephezulu ngasekunene", body: "I-Tokuly ngoku isesikrinini sasekhaya!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Khuphela",
      addToHome: "Yongeza kwisikrini sasekhaya",
      bookmark: "Yongeza i-Bookmark",
      cancel: "Rhoxisa",
      add: "Yongeza",
    },
    done: "Kuqondakele!",
  },

  status: {
    title: "Ngoku",
    install: {
      label: "Ifakiwe",
      yes: "Ewe",
      no: "Hayi okwangoku",
      yesHint: "Ujonge i-app efakiweyo.",
      noHint: "Ujonge iTokuly kwisikhangeli.",
    },
    push: {
      label: "Izaziso zokutyhala",
      on: "Vuliwe",
      off: "Cimile",
      blocked: "Vimbiwe",
      unsupported: "Ayixhaswa",
      onHint: "Esi sixhobo sifumana izaziso zakho nangona iTokuly ivaliwe.",
      offHint: "Zivule ukuze uve abahlobo bakho ngoko nangoko.",
      blockedHint: "Iisetingi zesikhangeli sakho zivimba izaziso zale ndawo.",
      unsupportedHint: "Esi sikhangeli asixhasi izaziso zokutyhala.",
      needsInstallHint:
        "Kwi-iPhone nakwi-iPad, izaziso zisebenza xa iTokuly isesikrinini sasekhaya.",
      open: "Vula iisetingi zezaziso",
    },
    offline: {
      label: "Ilungele ngaphandle kwe-intanethi",
      ready: "Ilungele",
      preparing: "Iyalungiselela",
      unsupported: "Ayixhaswa",
      readyHint:
        "Ukuba uqhagamshelwano luyaphuka, kuvela isikrini sokulinda, size sikubuyisele ngokuzenzekelayo.",
      preparingHint: "Phantse ilungele.",
      unsupportedHint: "Ngaphandle koqhagamshelwano, esi sikhangeli sibonisa iphepha laso lempazamo.",
    },
    version: {
      label: "Uguqulelo",
      latest: "Ihlaziyiwe",
      update: "Uhlaziyo lulungele",
      latestHint: "Usebenzisa iTokuly yamva nje.",
      updateHint: "Kukho uguqulelo olutsha. Ukuhlaziywa kuphinda kulayishe esi sikrini.",
      check: "Jonga",
      apply: "Hlaziywa",
      upToDate: "Usebenzisa uguqulelo lwamva nje!",
    },
  },

  storage: {
    title: "Ugcino",
    lead: "Ukugcinwa kweTokuly kwesi sixhobo.",
    used: "kusetyenziswa",
    of: "kwi-{{quota}} evumelekileyo",
    meter: "Ugcino olusetyenziswayo",
    unknown: "Esi sikhangeli asixeli ukuba kungakanani okusetyenziswayo.",
    files: "Iifayile ezigciniweyo ukuze kuvuleke ngokukhawuleza: {{count}}",
    clear: "Cima idatha yangaphandle kwe-intanethi",
    clearTitle: "Cima idatha yangaphandle kwe-intanethi?",
    clearBody:
      "Oku kususa iifayile ezigciniweyo ukuze kuvuleke ngokukhawuleza kwaye kukhulula indawo. Iakhawunti yakho nemiyalezo zihlala. Kuphela ukuqalisa okulandelayo kunokuthatha ixesha elide kancinci.",
    clearConfirm: "Cima",
    cleared: "Idatha yangaphandle kwe-intanethi icimile!",
    clearFailed: "Ayiphumelelanga… zama kwakhona",
  },

  update: {
    toast: "Kukho uguqulelo olutsha!",
    reload: "Hlaziywa",
    later: "Kamva",
  },

  offline: {
    label: "Awuxhunyiwe",
  },
} as const;
