export default {
  title: "pilno tai lo tutci",
  // The row in the settings list that leads here.
  settingsRow: { title: "pilno tai lo tutci", hint: "zdani vidni, na jorne, sorcu" },

  banner: {
    label: "jmina lo zdani vidni",
    title: "ko jmina lo do zdani vidni!",
    body: "kalri lo pa pencu, se kansa lo notci",
    inAppBody: "ko kalri ri ne'i la .safaris. tezu'e lo nu jmina",
    install: "jmina",
    howTo: "ta'i ma",
    dismiss: "ba",
  },

  install: {
    installedTitle: "do ca'o pilno lo tutci!",
    installedBody: "ko kalri ri fi lo sinxa lo do zdani vidni ca ro nu do djica.",
    justInstalledTitle: "mo'u jmina lo do zdani vidni!",
    justInstalledBody: "co'a ca ko kalri la .tokulis. fi lo ri sinxa lo do zdani vidni.",
    title: "ko jmina la .tokulis. lo do zdani vidni!",
    perks: {
      fast: "pa pencu lo sinxa gi'e ri kalri",
      push: "notci ca lo nu lo do pendo cu zukte da",
      calm: "stodi ca lo nu lo jorne cu ruble",
    },
    install: "jmina",
    howTo: "jarco mi ta'i ma jmina",
    hints: {
      menu: "ko cuxna zo'e po'u \"jmina lo tutci\" ja \"jmina lo zdani vidni\" fi lo cuxna be lo do kibro tutci.",
      macDock: "ne'i lo cuxna mruli pe la .safaris. ko cuxna File → \"Add to Dock\".",
      none: "ti poi kibro tutci na ka'e jmina lo tutci .i ko troci la .safaris. lo iPhone, ja la .krom. lo Android .e lo skami.",
    },
    installedToast: "mo'u jmina lo do zdani vidni! 🎉",
  },

  guide: {
    title: "nu jmina la .tokulis. lo do zdani vidni",
    lead: "ci tadji gi'e la .tokulis. cu simsa lo tutci!",
    inApp: {
      title: "pamoi ko kalri ri ne'i la .safaris.",
      body: "na ka'e jmina fi nenri ti poi tutci .i ko cuxna zo'e po'u \"kalri ne'i la .safaris.\" fi lo cuxna, ja ko fukpi lo judri gi'e setca ri ne'i la .safaris..",
      copy: "fukpi lo judri",
      copied: "mo'u fukpi! ko setca ri ne'i la .safaris.",
      copyFailed: "na ka'e fukpi… ko lacpu ze'a lo judri tezu'e lo nu fukpi",
    },
    steps: {
      share: {
        title: "ko pencu lo kansa batke",
        safari: "ri zvati lo mruli be la .safaris. .i va'o lo nu do na viska kei ko catlu nenri zo'e po'u \"…\".",
        browser: "ri zvati ne'a lo judri mruli.",
      },
      add: { title: "ko cuxna zo'e po'u \"jmina lo zdani vidni\"", body: "ko sarlu lo cnita tezu'e lo nu tolcri." },
      confirm: { title: "ko pencu zo'e po'u \"jmina\" lo pritu gapru", body: "gi'e la .tokulis. cu zvati lo do zdani vidni!" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "fukpi",
      addToHome: "jmina lo zdani vidni",
      bookmark: "jmina lo tcita",
      cancel: "sisti",
      add: "jmina",
    },
    done: "mi djuno!",
  },

  status: {
    title: "ca'o ca",
    install: {
      label: "se jmina",
      yes: "go'i",
      no: "na go'i ca'o",
      yesHint: "do ca'o catlu lo se jmina tutci.",
      noHint: "do ca'o catlu la .tokulis. ne'i lo kibro tutci.",
    },
    push: {
      label: "benji notci",
      on: "akti",
      off: "na akti",
      blocked: "se fanta",
      unsupported: "na se sarji",
      onHint: "ti poi tutci cu cpacu lo do notci ji'a ca lo nu la .tokulis. cu ganlo.",
      offHint: "ko akti ri tezu'e lo nu tirna fi lo do pendo zi.",
      blockedHint: "lo te cuxna be lo do kibro tutci cu fanta lo notci be ti poi stuzi.",
      unsupportedHint: "ti poi kibro tutci na sarji lo benji notci.",
      needsInstallHint:
        "lo iPhone .e lo iPad lo notci cu se pilno ba lo nu la .tokulis. cu zvati lo do zdani vidni.",
      open: "kalri lo te cuxna be lo notci",
    },
    offline: {
      label: "bredi lo nu na jorne",
      ready: "bredi",
      preparing: "ca'o bredi",
      unsupported: "na se sarji",
      readyHint:
        "ca lo nu do claxu lo jorne kei lo denpa vidni cu basti, gi'e xruti do ri da'i.",
      preparingHint: "jibni lo nu bredi.",
      unsupportedHint: "secau lo jorne kei ti poi kibro tutci cu jarco lo ri nabmi papri.",
    },
    version: {
      label: "klesi",
      latest: "cnino",
      update: "cnino cu bredi",
      latestHint: "do pilno lo cnino traji be la .tokulis..",
      updateHint: "zvati lo cnino klesi .i lo nu cninygau cu za'u re'u samymo'i ti poi vidni.",
      check: "catlu",
      apply: "cninygau",
      upToDate: "do pilno lo cnino traji klesi!",
    },
  },

  storage: {
    title: "sorcu stuzi",
    lead: "lo ni la .tokulis. cu ralte ti poi tutci.",
    used: "se pilno",
    of: "fi lo {{quota}} poi ka'e se pilno",
    meter: "se pilno sorcu stuzi",
    unknown: "ti poi kibro tutci na cusku lo ni se pilno.",
    files: "datnyvei poi se rejgau tezu'e lo nu sutra kalri: {{count}}",
    clear: "vimcu lo na jorne datni",
    clearTitle: "xu vimcu lo na jorne datni",
    clearBody:
      "ti vimcu lo datnyvei poi se rejgau tezu'e lo nu sutra kalri gi'e zifre lo stuzi .i lo do jaspu .e lo notci cu stali .i po'o lo bavla'i nu co'a ka'e dukse clani lo cmazimni.",
    clearConfirm: "vimcu",
    cleared: "mo'u vimcu lo na jorne datni!",
    clearFailed: "na pu snada… ko za'u re'u troci",
  },

  update: {
    toast: "zvati lo cnino klesi!",
    reload: "cninygau",
    later: "ba",
  },

  offline: {
    label: "do na jorne ca'o",
  },
} as const;
