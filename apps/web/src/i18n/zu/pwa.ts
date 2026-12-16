export default {
  title: "Ukusebenzisa njengohlelo",
  // The row in the settings list that leads here.
  settingsRow: { title: "Ukusebenzisa njengohlelo", hint: "Isikrini sasekhaya, ungaxhunyiwe, isitoreji" },

  banner: {
    label: "Engeza esikrinini sasekhaya",
    title: "Engeza kusikrini sakho sasekhaya!",
    body: "Kuvuleka ngokuthepha, nezaziso",
    inAppBody: "Vula nge-Safari ukuze uyengeze",
    install: "Engeza",
    howTo: "Kanjani",
    dismiss: "Kamva",
  },

  install: {
    installedTitle: "Usebenzisa uhlelo!",
    installedBody: "Vula kusithonjana esikrinini sakho sasekhaya noma nini.",
    justInstalledTitle: "Kungezwe esikrinini sasekhaya!",
    justInstalledBody: "Kusukela manje, vula i-Tokuly kusithonjana sayo esikrinini sasekhaya.",
    title: "Engeza i-Tokuly esikrinini sakho sasekhaya!",
    perks: {
      fast: "Ukuthepha kanye kusithonjana, bese kuyavuleka",
      push: "Izaziso lapho abangani bakho benza okuthile",
      calm: "Ihlala izolile noma uxhumo lubuthakathaka",
    },
    install: "Faka",
    howTo: "Ngibonise ukuthi ngingengeza kanjani",
    hints: {
      menu: "Khetha okuthi “Faka uhlelo” noma “Engeza esikrinini sasekhaya” kumenyu yesiphequluli sakho.",
      macDock: "Kubha yemenyu ye-Safari, khetha u-Ifayela → “Engeza ku-Dock”.",
      none: "Lesi siphequluli asikwazi ukufaka izinhlelo. Zama i-Safari ku-iPhone, noma i-Chrome ku-Android namakhompyutha.",
    },
    installedToast: "Kungezwe esikrinini sasekhaya! 🎉",
  },

  guide: {
    title: "Ukwengeza i-Tokuly esikrinini sasekhaya",
    lead: "Izinyathelo ezintathu nje, bese i-Tokuly isebenza njengohlelo!",
    inApp: {
      title: "Qala uvule nge-Safari",
      body: "Ayikwazi ukwengezwa kusuka ngaphakathi kwalolu hlelo. Khetha okuthi “Vula nge-Safari” kumenyu, noma kopisha isixhumanisi usinamathisele kwi-Safari.",
      copy: "Kopisha isixhumanisi",
      copied: "Kukopishiwe! Kunamathisele kwi-Safari",
      copyFailed: "Akukwazekanga ukukopisha… cindezela isikhathi eside ikheli ukuze ulikopishe",
    },
    steps: {
      share: {
        title: "Thepha inkinobho Yokwabelana",
        safari: "Iku-bha le-Safari. Uma ungayiboni, bheka ngaphakathi ku-“…”.",
        browser: "Iseceleni kwebha yekheli.",
      },
      add: { title: "Khetha okuthi “Engeza esikrinini sasekhaya”", body: "Skrolela phansi ukuze uyithole." },
      confirm: { title: "Thepha okuthi “Engeza” phezulu ngakwesokudla", body: "I-Tokuly isesikrinini sakho sasekhaya!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopisha",
      addToHome: "Engeza esikrinini sasekhaya",
      bookmark: "Engeza kubhukhimakhi",
      cancel: "Khansela",
      add: "Engeza",
    },
    done: "Kulungile!",
  },

  status: {
    title: "Manje",
    install: {
      label: "Kufakiwe",
      yes: "Yebo",
      no: "Akukabi",
      yesHint: "Ubuka uhlelo olufakiwe.",
      noHint: "Ubuka i-Tokuly kusiphequluli.",
    },
    push: {
      label: "Izaziso zokusunduza",
      on: "Kuvuliwe",
      off: "Kuvaliwe",
      blocked: "Kuvinjiwe",
      unsupported: "Akusekelwe",
      onHint: "Le divayisi ithola izaziso zakho noma i-Tokuly ivaliwe.",
      offHint: "Zivule ukuze uzwe kubangani bakho ngokushesha.",
      blockedHint: "Izilungiselelo zesiphequluli sakho zivimba izaziso zale sayithi.",
      unsupportedHint: "Lesi siphequluli asisekeli izaziso zokusunduza.",
      needsInstallHint:
        "Ku-iPhone ne-iPad, izaziso zisebenza uma i-Tokuly isesikrinini sasekhaya.",
      open: "Vula izilungiselelo zezaziso",
    },
    offline: {
      label: "Ilungele ungaxhunyiwe",
      ready: "Ilungile",
      preparing: "Iyalungiselela",
      unsupported: "Akusekelwe",
      readyHint:
        "Uma uxhumo lunqanyuliwe, kuvela isikrini sokulinda, bese kubuyelwa kusona ngokuzenzakalelayo.",
      preparingHint: "Kusele kancane.",
      unsupportedHint: "Ngaphandle koxhumo, lesi siphequluli sibonisa ikhasi laso lephutha.",
    },
    version: {
      label: "Inguqulo",
      latest: "Isesimanje",
      update: "Isibuyekezo silungile",
      latestHint: "Usebenzisa i-Tokuly yakamuva.",
      updateHint: "Kunenguqulo entsha. Ukuvuselela kubuyisela lesi sikrini.",
      check: "Hlola",
      apply: "Buyekeza",
      upToDate: "Usebenzisa inguqulo yakamuva!",
    },
  },

  storage: {
    title: "Isitoreji",
    lead: "Ungakanani u-Tokuly agcina kule divayisi.",
    used: "iyasetshenziswa",
    of: "kwe-{{quota}} engase isebenzise",
    meter: "Isitoreji esisetshenziswayo",
    unknown: "Lesi siphequluli asisho ukuthi kungakanani okusetshenziswayo.",
    files: "Amafayela alondolozwe ukuze avuleke ngokushesha: {{count}}",
    clear: "Sula idatha engaxhunyiwe",
    clearTitle: "Sula idatha engaxhunyiwe?",
    clearBody:
      "Lokhu kususa amafayela alondolozwe ukuze avuleke ngokushesha futhi kukhulula isikhala. I-akhawunti yakho nemiyalezo kuyahlala. Ukuqalisa okulandelayo kungathatha isikhashana.",
    clearConfirm: "Sula",
    cleared: "Idatha engaxhunyiwe isuliwe!",
    clearFailed: "Akuphumelelanga… zama futhi",
  },

  update: {
    toast: "Kunenguqulo entsha!",
    reload: "Buyekeza",
    later: "Kamva",
  },

  offline: {
    label: "Awuxhunyiwe",
  },
} as const;
