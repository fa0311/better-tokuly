export default {
  title: "ऐप रूप में वापरो",
  // The row in the settings list that leads here.
  settingsRow: { title: "ऐप रूप में वापरो", hint: "होम स्क्रीन, ऑफलाइन, स्टोरेज" },

  banner: {
    label: "होम स्क्रीन पर जोड़ो",
    title: "होम स्क्रीन पर जोड़ो!",
    body: "एक टैप सूं खुलै, सूचनां भी आवै",
    inAppBody: "जोड़ण खातर Safari में खोलो",
    install: "जोड़ो",
    howTo: "कैसे",
    dismiss: "आगै",
  },

  install: {
    installedTitle: "थें ऐप वापर रिया हो!",
    installedBody: "होम स्क्रीन रै आइकन सूं कदई भी खोल सको हो।",
    justInstalledTitle: "होम स्क्रीन पर जोड़ दियो!",
    justInstalledBody: "अब सूं होम स्क्रीन पर Tokuly रै आइकन सूं खोलो।",
    title: "Tokuly नै होम स्क्रीन पर जोड़ो!",
    perks: {
      fast: "आइकन पर एक टैप अर वो खुल ग्यो",
      push: "दोस्त के कर रिया है वो सूचना सूं पतो चालै",
      calm: "कमजोर कनेक्शन पर भी ठंडो रैला",
    },
    install: "इंस्टॉल करो",
    howTo: "जोड़ण रो तरीको दिखाओ",
    hints: {
      menu: "ब्राउज़र रै मेन्यू सूं “ऐप इंस्टॉल करो” या “होम स्क्रीन पर जोड़ो” चुनो।",
      macDock: "Safari री मेन्यू बार में फ़ाइल → “Dock में जोड़ो” चुनो।",
      none: "ई ब्राउज़र ऐप इंस्टॉल नी कर सकै। iPhone पर Safari, या Android अर कंप्यूटर पर Chrome अजमाओ।",
    },
    installedToast: "होम स्क्रीन पर जोड़ दियो! 🎉",
  },

  guide: {
    title: "Tokuly नै होम स्क्रीन पर जोड़णो",
    lead: "तीन कदम अर Tokuly ऐप री तरह चलै!",
    inApp: {
      title: "पैलै Safari में खोलो",
      body: "ई ऐप री अंदर सूं जोड़ नी सक्या। मेन्यू सूं “Safari में खोलो” चुनो, या लिंक कॉपी करके Safari में चिपकाओ।",
      copy: "लिंक कॉपी करो",
      copied: "कॉपी कर दियो! Safari में चिपकाओ",
      copyFailed: "कॉपी नी हो सक्यो… कॉपी करण खातर पता दबाई राखो",
    },
    steps: {
      share: {
        title: "शेयर बटन दबाओ",
        safari: "वो Safari री बार में है। नी दिखै तो “…” री अंदर देखो।",
        browser: "वो एड्रेस बार रै बगल में है।",
      },
      add: { title: "“Add to Home Screen” चुनो", body: "ढूंढण खातर नीचै स्क्रॉल करो।" },
      confirm: { title: "ऊपर दाईं ओर “Add” दबाओ", body: "अर Tokuly होम स्क्रीन पर है!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "कॉपी",
      addToHome: "होम स्क्रीन पर जोड़ो",
      bookmark: "बुकमार्क जोड़ो",
      cancel: "रद्द करो",
      add: "जोड़ो",
    },
    done: "समझ ग्यो!",
  },

  status: {
    title: "अभी री स्थिति",
    install: {
      label: "इंस्टॉल",
      yes: "हां",
      no: "अभी नी",
      yesHint: "थें इंस्टॉल करियो ऐप देख रिया हो।",
      noHint: "थें अभी ब्राउज़र में Tokuly देख रिया हो।",
    },
    push: {
      label: "पुश सूचनां",
      on: "चालू",
      off: "बंद",
      blocked: "ब्लॉक",
      unsupported: "सपोर्ट नी",
      onHint: "Tokuly बंद होवै तब भी ई डिवाइस पर सूचनां आवैली।",
      offHint: "चालू करो तो दोस्तां री खबर तुरंत मिलैली।",
      blockedHint: "ब्राउज़र री सेटिंग इण साइट री सूचनां रोक री है।",
      unsupportedHint: "ई ब्राउज़र पुश सूचनां सपोर्ट नी करै।",
      needsInstallHint:
        "iPhone अर iPad पर Tokuly होम स्क्रीन पर होवै तब सूचनां चलैली।",
      open: "सूचना सेटिंग खोलो",
    },
    offline: {
      label: "ऑफलाइन तैयार",
      ready: "तैयार",
      preparing: "तैयारी हो री है",
      unsupported: "सपोर्ट नी",
      readyHint:
        "कनेक्शन चला जावै तो एक इंतजार रो पन्नो आवै, अर जुड़ै पाछै आप सूं वापस ले आवै।",
      preparingHint: "लगभग तैयार।",
      unsupportedHint: "बिना कनेक्शन के ई ब्राउज़र आपरो एरर पन्नो दिखावै।",
    },
    version: {
      label: "वर्जन",
      latest: "नवीनतम",
      update: "अपडेट उपलब्ध",
      latestHint: "थें सब सूं नवी Tokuly वापर रिया हो।",
      updateHint: "नवो वर्जन है। अपडेट करै तो ई पन्नो फेर लोड होवैला।",
      check: "जांचो",
      apply: "अपडेट करो",
      upToDate: "थें नवीनतम वर्जन पर हो!",
    },
  },

  storage: {
    title: "स्टोरेज",
    lead: "Tokuly ई डिवाइस पर कितनो राखै है।",
    used: "उपयोग में",
    of: "{{quota}} तक वापर सको हो",
    meter: "स्टोरेज उपयोग",
    unknown: "ई ब्राउज़र कितनो उपयोग हो रियो है वो नी बतावै।",
    files: "जल्दी खोलण खातर सहेजियो फाइल: {{count}}",
    clear: "ऑफलाइन डेटा हटाओ",
    clearTitle: "ऑफलाइन डेटा हटावां?",
    clearBody:
      "जल्दी खोलण खातर सहेजियो फाइल हटैली अर जगह खुलैली। थारो खातो अर संदेश रैला। सिरफ अगली वार थोड़ी देर लग सकै।",
    clearConfirm: "हटाओ",
    cleared: "ऑफलाइन डेटा हटा दियो!",
    clearFailed: "ई काम नी हो सक्यो… फेर कोशिश करो",
  },

  update: {
    toast: "नवो वर्जन है!",
    reload: "अपडेट करो",
    later: "आगै",
  },

  offline: {
    label: "थें ऑफलाइन हो",
  },
} as const;
