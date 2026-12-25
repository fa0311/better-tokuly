export default {
  title: "App-mi gipai gə",
  // The row in the settings list that leads here.
  settingsRow: { title: "App-mi gipai gə", hint: "Home Screen, offline, storage" },

  banner: {
    label: "Home Screen-wei tɔŋ",
    title: "Home Screen-wei tɔŋ!",
    body: "Ek tap-mi kʰul-n, suchana-sit",
    inAppBody: "Tɔŋ-nəi Safari-wei kʰol",
    install: "Tɔŋ",
    howTo: "Kəstə",
    dismiss: "Pʰer",
  },

  install: {
    installedTitle: "Tə app gipai gə-i dai-n!",
    installedBody: "Home Screen-əi icon-a kabʰi pani kʰol.",
    justInstalledTitle: "Home Screen-wei tɔŋ-da!",
    justInstalledBody: "Abə-a Tokuly Home Screen icon-a kʰol.",
    title: "Tokuly Home Screen-wei tɔŋ!",
    perks: {
      fast: "Icon-wei ek tap əŋ kʰul-da",
      push: "Saathi-nu kə gə-i dai-n suchana pə-n",
      calm: "Kamzor connection-wei pani santi-mi cal-n",
    },
    install: "Install gə",
    howTo: "Kəstə tɔŋ-n tsək-ə",
    hints: {
      menu: "Browser menu-a “Install app” ya “Add to Home screen” tsun.",
      macDock: "Safari menu bar-wei File → “Add to Dock” tsun.",
      none: "I browser app install gəi-n gipai-n. iPhone-wei Safari, ya Android/computer-wei Chrome tsək.",
    },
    installedToast: "Home Screen-wei tɔŋ-da! 🎉",
  },

  guide: {
    title: "Tokuly Home Screen-wei tɔŋ-nəi",
    lead: "Tin kadam əŋ Tokuly app-mi kam gə-n!",
    inApp: {
      title: "Pəila Safari-wei kʰol",
      body: "I app bhitri-a tɔŋ gəi-n gipai-n. Menu-a “Open in Safari” tsun, ya link copy gə Safari-wei paste gə.",
      copy: "Link copy gə",
      copied: "Copy-da! Safari-wei paste gə",
      copyFailed: "Copy gəi-n gipai-da… thəgana dabai rəkʰ-da copy gə",
    },
    steps: {
      share: {
        title: "Share button tap gə",
        safari: "Safari bar-wei dai-n. Nəi tsək-da ho-da “…” bhitri tsək.",
        browser: "Thəgana bar-nagi dai-n.",
      },
      add: { title: "“Add to Home Screen” tsun", body: "Tsək-nəi tala sar." },
      confirm: { title: "Daya upar “Add” tap gə", body: "Abə Tokuly Home Screen-wei dai-n!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Copy",
      addToHome: "Add to Home Screen",
      bookmark: "Add Bookmark",
      cancel: "Cancel",
      add: "Add",
    },
    done: "Bujʰ-da!",
  },

  status: {
    title: "Abə",
    install: {
      label: "Install-da",
      yes: "Ho",
      no: "Abə gəi-n",
      yesHint: "Tə install-da app tsək-i dai-n.",
      noHint: "Tə browser-wei Tokuly tsək-i dai-n.",
    },
    push: {
      label: "Push suchana",
      on: "On",
      off: "Off",
      blocked: "Rok-da",
      unsupported: "Gipai gəi-n",
      onHint: "Tokuly band ho-da pani i device-wei suchana pə-n.",
      offHint: "Saathi-əi khabar jaldi pə-nəi on gə.",
      blockedHint: "Browser settings i site-əi suchana rok-i dai-n.",
      unsupportedHint: "I browser push suchana gipai gəi-n.",
      needsInstallHint:
        "iPhone əŋ iPad-wei, Tokuly Home Screen-wei ho-da pʰer suchana kam gə-n.",
      open: "Suchana settings kʰol",
    },
    offline: {
      label: "Offline taiyar",
      ready: "Taiyar",
      preparing: "Taiyar gəi-n",
      unsupported: "Gipai gəi-n",
      readyHint:
        "Connection ja-da intəzar screen aba-n, pʰer aphi wapas lya-n.",
      preparingHint: "Lagbʰag taiyar.",
      unsupportedHint: "Connection gəi-n ho-da i browser aphi error page tsək-ə-n.",
    },
    version: {
      label: "Sanskaran",
      latest: "Nəwa-mi dai-n",
      update: "Update taiyar",
      latestHint: "Tə sab-a nəwa Tokuly-wei dai-n.",
      updateHint: "Nəwa sanskaran dai-n. Update gə-da i screen reload bən-n.",
      check: "Tsək",
      apply: "Update gə",
      upToDate: "Tə sab-a nəwa sanskaran-wei dai-n!",
    },
  },

  storage: {
    title: "Storage",
    lead: "I device-wei Tokuly kati rəkʰ-i dai-n.",
    used: "gipai-da",
    of: "{{quota}} gipai-n mil-n-mi",
    meter: "Gipai-da storage",
    unknown: "I browser kati gipai-da bɔl gəi-n.",
    files: "Jaldi kʰol-nəi save-da file: {{count}}",
    clear: "Offline data saaf gə",
    clearTitle: "Offline data saaf gə-n?",
    clearBody:
      "I jaldi kʰol-nəi save-da file hatə-n əŋ thəŋ kʰali bən-n. Account əŋ sandes rə-n. Pʰer suru-wei alik samay lag-n gipai-n.",
    clearConfirm: "Saaf gə",
    cleared: "Offline data saaf-da!",
    clearFailed: "Gəi-n gipai-da… pʰer tsək",
  },

  update: {
    toast: "Nəwa sanskaran dai-n!",
    reload: "Update gə",
    later: "Pʰer",
  },

  offline: {
    label: "Tə offline dai-n",
  },
} as const;
