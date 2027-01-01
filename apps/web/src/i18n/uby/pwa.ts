export default {
  title: "Tətbiq kimi istifadə et",
  // The row in the settings list that leads here.
  settingsRow: { title: "Tətbiq kimi istifadə et", hint: "Ana ekran, oflayn, saxlama" },

  banner: {
    label: "Ana ekrana əlavə et",
    title: "Ana ekranına əlavə et!",
    body: "Bir toxunuşla açılır, bildirişlərlə",
    inAppBody: "Əlavə etmək üçün Safari-də aç",
    install: "Əlavə et",
    howTo: "Necə",
    dismiss: "Sonra",
  },

  install: {
    installedTitle: "Tətbiqi istifadə edirsən!",
    installedBody: "İstədiyin vaxt Ana ekrandakı ikonundan aç.",
    justInstalledTitle: "Ana ekranına əlavə edildi!",
    justInstalledBody: "İndidən Tokuly-u Ana ekrandakı ikonundan aç.",
    title: "Tokuly-u Ana ekranına əlavə et!",
    perks: {
      fast: "İkona bir toxunuş və açıqdır",
      push: "Dostların bir şey edəndə bildiriş",
      calm: "Zəif bağlantıda da sakit qalır",
    },
    install: "Quraşdır",
    howTo: "Necə əlavə edəcəyimi göstər",
    hints: {
      menu: "Brauzer menyusundan “Tətbiqi quraşdır” və ya “Ana ekrana əlavə et” seç.",
      macDock: "Safari menyu çubuğunda File → “Add to Dock” seç.",
      none: "Bu brauzer tətbiq quraşdıra bilmir. iPhone-da Safari, Android və kompüterdə Chrome sına.",
    },
    installedToast: "Ana ekranına əlavə edildi! 🎉",
  },

  guide: {
    title: "Tokuly-u Ana ekranına əlavə etmək",
    lead: "Üç addım və Tokuly tətbiq kimi işləyir!",
    inApp: {
      title: "Əvvəl Safari-də aç",
      body: "Bu tətbiqin içindən əlavə edilə bilmir. Menyudan “Safari-də aç” seç və ya linki kopiya edib Safari-yə yapışdır.",
      copy: "Linki kopiya et",
      copied: "Kopiya edildi! Safari-yə yapışdır",
      copyFailed: "Kopiya edilmədi… ünvanı basılı tutub kopiya et",
    },
    steps: {
      share: {
        title: "Paylaş düyməsinə toxun",
        safari: "Safari panelindədir. Görmürsənsə “…” içində axtar.",
        browser: "Ünvan çubuğunun yanındadır.",
      },
      add: { title: "“Ana ekrana əlavə et” seç", body: "Tapmaq üçün aşağı sürüşdür." },
      confirm: { title: "Yuxarı sağda “Əlavə et” toxun", body: "Və Tokuly Ana ekranındadır!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "Kopiya",
      addToHome: "Ana ekrana əlavə et",
      bookmark: "Əlfəcin əlavə et",
      cancel: "Ləğv et",
      add: "Əlavə et",
    },
    done: "Başa düşdüm!",
  },

  status: {
    title: "İndi",
    install: {
      label: "Quraşdırılıb",
      yes: "Bəli",
      no: "Hələ yox",
      yesHint: "Quraşdırılmış tətbiqə baxırsan.",
      noHint: "Tokuly-u brauzerdə görürsən.",
    },
    push: {
      label: "Push bildirişləri",
      on: "Açıq",
      off: "Bağlı",
      blocked: "Bloklanıb",
      unsupported: "Dəstəklənmir",
      onHint: "Bu cihaz Tokuly bağlı olsa da bildirişlərini alır.",
      offHint: "Dostlarından dərhal xəbər almaq üçün aç.",
      blockedHint: "Brauzer ayarların bu sayt üçün bildirişləri bloklayır.",
      unsupportedHint: "Bu brauzer push bildirişlərini dəstəkləmir.",
      needsInstallHint:
        "iPhone və iPad-də bildirişlər Tokuly Ana ekranda olandan sonra işləyir.",
      open: "Bildiriş ayarlarını aç",
    },
    offline: {
      label: "Oflayn hazır",
      ready: "Hazır",
      preparing: "Hazırlanır",
      unsupported: "Dəstəklənmir",
      readyHint:
        "Bağlantı getsə gözləmə ekranı görünür, sonra özü geri gətirir.",
      preparingHint: "Az qalıb.",
      unsupportedHint: "Bağlantı olmadan bu brauzer öz xəta səhifəsini göstərir.",
    },
    version: {
      label: "Versiya",
      latest: "Yenidir",
      update: "Yeniləmə hazırdır",
      latestHint: "Ən yeni Tokuly-dasan.",
      updateHint: "Yeni versiya var. Yeniləmə bu ekranı yenidən yükləyər.",
      check: "Yoxla",
      apply: "Yenilə",
      upToDate: "Ən yeni versiyadasan!",
    },
  },

  storage: {
    title: "Saxlama",
    lead: "Tokuly bu cihazda nə qədər saxlayır.",
    used: "istifadədə",
    of: "istifadə edə biləcəyi {{quota}} içindən",
    meter: "İstifadədə olan saxlama",
    unknown: "Bu brauzer nə qədər istifadə olunduğunu demir.",
    files: "Daha tez açmaq üçün saxlanan fayllar: {{count}}",
    clear: "Oflayn məlumatı təmizlə",
    clearTitle: "Oflayn məlumat təmizlənsin?",
    clearBody:
      "Bu, daha tez açmaq üçün saxlanan faylları silir və yer açır. Akʷawntun və mesajların qalır. Yalnız növbəti açılış bir az uzun ola bilər.",
    clearConfirm: "Təmizlə",
    cleared: "Oflayn məlumat təmizləndi!",
    clearFailed: "Alınmadı… yenidən sına",
  },

  update: {
    toast: "Yeni versiya var!",
    reload: "Yenilə",
    later: "Sonra",
  },

  offline: {
    label: "Oflaynsan",
  },
} as const;
