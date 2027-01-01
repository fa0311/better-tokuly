export default {
  title: "Pilno lo programa",
  // The row in the settings list that leads here.
  settingsRow: { title: "Pilno lo programa", hint: "Zdani skrin, na net, satci stuzi" },

  banner: {
    label: "Jmina fi Zdani Skrin",
    title: "Jmina fi ledo Zdani Skrin!",
    body: "Kalri lo pa clike, lo djuno",
    inAppBody: "Kalri ti vi Safari lo nu jmina ti",
    install: "Jmina",
    howTo: "Makau",
    dismiss: "Baldai",
  },

  install: {
    installedTitle: "Do pilno le programa ca!",
    installedBody: "Kalri ti ze le ikonu vi ledo Zdani Skrin ca le nu do djica.",
    justInstalledTitle: "Jmina fi ledo Zdani Skrin!",
    justInstalledBody: "Ze ca, kalri Tokuly ze le ri ikonu vi ledo Zdani Skrin.",
    title: "Jmina Tokuly fi ledo Zdani Skrin!",
    perks: {
      fast: "Pa clike vi le ikonu je ti kalri",
      push: "Djuno ca le nu ledo pendo cu facki da",
      calm: "Stali smaji vi malnet",
    },
    install: "Setci",
    howTo: "Viska mi makau jmina ti",
    hints: {
      menu: "Cuxna “Setci programa” a “Jmina fi zdani skrin” ze le menu be ledo broura.",
      macDock: "Vi le menu be Safari, cuxna File → “Add to Dock”.",
      none: "Ti broura na ka setci programa. Troci Safari vi iPhone, a Chrome vi Android je skami.",
    },
    installedToast: "Jmina fi ledo Zdani Skrin! 🎉",
  },

  guide: {
    title: "Jmina Tokuly fi ledo Zdani Skrin",
    lead: "Ci tadji je Tokuly cu drani simsa pa programa!",
    inApp: {
      title: "Pamoa, kalri ti vi Safari",
      body: "Na ka jmina ti ze cnita ti programa. Cuxna “Kalri vi Safari” ze le menu, a fukpi le ctai je setca ti vi Safari.",
      copy: "Fukpi ctai",
      copied: "Fukpi! Setca ti vi Safari",
      copyFailed: "Na ka fukpi… catke je stali le adresi lo nu fukpi ti",
    },
    steps: {
      share: {
        title: "Clike le Spagau butca",
        safari: "Ti cu vi le mruca be Safari. Iceu do no viska ti, sisku vi “…”.",
        browser: "Ti cu jbini le adresi mruca.",
      },
      add: { title: "Cuxna “Jmina fi Zdani Skrin”", body: "Muvdu dizlo lo nu fundu ti." },
      confirm: { title: "Clike “Jmina” vi pritu galtu", body: "Je Tokuly cu vi ledo Zdani Skrin!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Fukpi",
      addToHome: "Jmina fi Zdani Skrin",
      bookmark: "Jmina satci",
      cancel: "Sisti",
      add: "Jmina",
    },
    done: "Djuno!",
  },

  status: {
    title: "Ca",
    install: {
      label: "Setci",
      yes: "Go'i",
      no: "Na ca",
      yesHint: "Do viska le setci programa.",
      noHint: "Do viska Tokuly vi pa broura.",
    },
    push: {
      label: "Pulsupu djuno",
      on: "Akti",
      off: "Na akti",
      blocked: "Bloka",
      unsupported: "Na se sarxe",
      onHint: "Ti ditca cu te cpacu ledo djuno ji ca le nu Tokuly cu gantou.",
      offHint: "Gasnu akti ti lo nu tirna ledo pendo diredi.",
      blockedHint: "Le setci be ledo broura cu bloka djuno mu ti stuzi.",
      unsupportedHint: "Ti broura no sarxe pulsupu djuno.",
      needsInstallHint:
        "Vi iPhone je iPad, djuno cu drani ca le nu Tokuly cu vi ledo Zdani Skrin.",
      open: "Kalri setci be djuno",
    },
    offline: {
      label: "Na net drani",
      ready: "Drani",
      preparing: "Bredi",
      unsupported: "Na se sarxe",
      readyHint:
        "Cliva le net je pa denpa skrin cu te cpacu, je krixa do sevzi.",
      preparingHint: "Jbini drani.",
      unsupportedHint: "Sei no net, ti broura cu viska le ri fliba papri.",
    },
    version: {
      label: "Versi",
      latest: "Cninu",
      update: "Cnigau drani",
      latestHint: "Do vi le cninu Tokuly.",
      updateHint: "Pa cninu versi cu zvati. Cnigau cu lodji fa ti skrin.",
      check: "Ckaji",
      apply: "Cnigau",
      upToDate: "Do vi le cninu versi!",
    },
  },

  storage: {
    title: "Satci stuzi",
    lead: "Le kancu poi Tokuly cu satci vi ti ditca.",
    used: "pilno",
    of: "ze le {{quota}} poi ka pilno",
    meter: "Satci stuzi pilno",
    unknown: "Ti broura no cusku le kancu poi pilno.",
    files: "Faile satci lo nu sutra kalri: {{count}}",
    clear: "Vimcu na net datni",
    clearTitle: "Vimcu na net datni?",
    clearBody:
      "Ti vimcu le faile satci lo nu sutra kalri je zifre stuzi. Ledo kontua je notci cu stali. Po le balvi steti ka clani lo cmalo.",
    clearConfirm: "Vimcu",
    cleared: "Na net datni vimcu!",
    clearFailed: "Ta na snada… troci fa",
  },

  update: {
    toast: "Pa cninu versi cu zvati!",
    reload: "Cnigau",
    later: "Baldai",
  },

  offline: {
    label: "Do na vi net",
  },
} as const;
