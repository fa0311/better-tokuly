import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Lǟ jelāks um lauaarvutīlt!",
    lead: "Juhtõ um vaņtlimizt OBS kõrdõl ja pidā rõkõ silm pǟl. Lǟ sizzõl um Tokuly kontõks, ku algtõ.",
    start: "Lǟ sizzõl brauserõks",
    starting: "Valmistõb…",
    codeTitle: "Kinnita sīe kōd um brauserõs",
    codeLead:
      "Sin brauser avāb Tokuly kinnitõmõs-lēḑ. Ku sīe nägțõb īž kōdõ, vajūtõ “Kinnita”.",
    codeLabel: "Kinnitõmõs-kōd",
    openAgain: "Ava brauser ūžõstõ",
    copyLink: "Kopīerõ liŋkõ",
    linkCopied: "Liŋkõ kopīertõd!",
    waiting: "Vȯtõb sin kinnitõmizt…",
    expiresIn: "Aigūbõb {{minutes}} min pǟrast",
    cancel: "Katkõsta",
    denied: "Sizzõl-lǟmi kīeldi. Ku sa sīe iļļi algtõd, prōvõ ūžõstõ.",
    expired: "Kōd aigūn. Algtõ paldīžõks ūžõstõ.",
    failed: "Äb sōnd sizzõl lǟdõ. Vaņtļõ um ühendõstõ ja prōvõ ūžõstõ.",
    notRemembered:
      "Sīe arvutī võtī-rõngaz äb ūo kȭlbatõb, seļļīz sa peadõd jeddõpǟlõn kõrdõs ūžõstõ sizzõl lǟmõ.",
    safety: "Äla kunāgiz jagā kōdõ. Vaitõl sin iļļi brauser lǟtõb sind sizzõl.",
  },
  server: {
    title: "Kummi serverõ?",
    lead: "Igi võib kaitsõ Tokuly serverõt. Kīetõ um serverõ adress (näggõks tokuly.example).",
    label: "Serverõ adress",
    submit: "Ühendõ sīe serverõks",
    checking: "Vaņtlõb serverõt…",
    change: "Mõiti serverõt",
    back: "Tagān",
    invalid:
      "Sīe äb nägțõ adressõlt. Kīerata sīedõ kui tokuly.example agā https://tokuly.example.",
    insecure: "Vaitõl https serveridi võib kātõ. Vaņtļõ, ku adress algõb https:// īdskubs.",
    unreachable:
      "Serverõ jūrõ äb sōnd jõvvõ. Vaņtļõ, ku adress um Tokuly server ja ku sa ād ühendõsõs.",
    notTokuly: "Sīe äb nägțõ Tokuly serverõlt. Vaņtļõ adressõ.",
    notKept: "Serverõt äb sōnd pandõ tāgiž. Käivita aplikātsijõ ūžõstõ ja prōvõ ūžõstõ.",
  },
  views: {
    label: "Vaņtlimizt",
  },
  overlays: {
    urlHidden: "(peitõd — vajūtõ nägțõ, ku nǟdõ)",
    previewLead:
      "Ku pāndõd tāgiž, sīe nägțõb vidžetõ täpsõlt nī, ku OBS siedā nägțõb. Prōv-alertõd nǟdõbõd ka tǟl.",
    previewElsewhere:
      "Sīe vidžetõ URL vīž mū serverõ jūrõ kui sīe, kīen sa vaļļõd, seļļīz siedā äb nägțõ tǟl.",
  },
  account: {
    signOut: "Lǟ ulzõ",
    signedInAs: "Sizzõl lǟndõd kui {{name}}",
  },
  streams: {
    title: "Vaņtlimiztõd",
    empty: "Vel äb ūo vaņtlimiztidi. Algtõ īd “Lūo vaņtlimizõks”!",
    noChannelTitle: "Lūo ežmi kanāl!",
    noChannelBody: "Sa lǟd jelāks kanālst. Sīe võtāb 30 sekundit webõs.",
    openWeb: "Lūo īd webõs",
    reload: "Lōdõ ūžõstõ",
    pick: "Vaļļõ vaņtlimizõks kurõ pūolstõ",
    pickLead: "Sīe vaņtlimizõks-võtī, rõk ja jelāks-nummõrd nǟdõbõd tǟl.",
  },
  monitor: {
    title: "Mis vaņtijizt sōbõd",
    lead: "Mängõb media-serverõst nī, ku vaņtijizt siedā mängõbõd. Vaņtļõ, ku piltõ ja īlõks jõvvõbõd, ja kui pǟlgi nänt ātõd tagān.",
    connecting: "Vȯtõb piltõ…",
    transport: "Mängõmi",
    webrtc: "Madālõ viivõks (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Vaņtijizt vaņtlõbõd madālõ viivõksõks",
    viewersHls: "Vaņtijizt vaņtlõbõd HLS pǟl",
  },
  archive: {
    title: "Arhīv",
    readyLead: "Vaņtļõ sīedõ webõs, rõkõks kõrdõl ūžõstõ mängõmõks.",
    watch: "Vaņtļõ arhīvõ",
    none: 'Sīel vaņtlimizõl äb ūo arhīvõ ("Pidā arhīvõ" um kinni, agā midāgõst äb salvestõd).',
  },
  create: {
    title: "Lūo vaņtlimizõks",
    titleLabel: "Pealkīra",
    schedule: "Pandõ pǟrõks aigõks",
    when: "Algõb",
    submit: "Lūo vaņtlimizõks",
    submitScheduled: "Pandõ vaņtlimizõks plāni",
  },
  edit: {
    audienceOnWeb: "Sīedõ publikõ (rōndõ, lǟnd sõbrād) mõitõbõd webõs.",
  },
  publish: {
    methodLead: "Lǟ jelāks õigi sīest aplikātsijst, agā kātõ OBS agā mū encoderõ.",
    app: "Sīest aplikātsijst",
    denied: "Kamera ja mikrofōnõ pääsõ um kinni. Vaņtļõ um arvutī prīvatõmõ-sättõdi",
    unsupported: "Sīe sīļmõ äb voi aplikātsijst jelāks lǟdõ. Kātõ OBS agā mū encoderõ",
    keepOpen:
      "Pidā sīe akkõn lahti. Mū vaņtlimizõlõ vaņtlimi agā aplikātsijõ kīlmi lopātab sōtmizõ.",
  },
  stream: {
    goLive: "Lǟ jelāks",
    end: "Lopta vaņtlimizõks",
    endConfirm: "Lopta vaņtlimizõks? Vaņtijiztõn tīedõbõd ja siedā äb voi jätkõ.",
    cancel: "Katkõsta vaņtlimizõks",
    cancelConfirm: "Katkõsta sīe vaņtlimizõks? Sīe lǟbõb plānõst ārā.",
    openPage: "Ava vaņtlimi-lēḑ um brauserõs",
  },
  stats: {
    label: "Praegõst",
    viewers: "Vaņtlõbõd",
    peak: "Pǟlmiž",
    likes: "Kītõmizt",
    gifts: "Kinkiž",
    giftCoins: "{{formatted}} kouņšti",
    uptime: "Pǟlõs-aig",
  },
  chat: {
    slowMode: "Aeglõz režiim",
    unpin: "Vȭta kinnitus ārmõ",
    unpinned: "Kinnitus ārmõ võttõd",
  },
  confirm: {
    yes: "Jā",
    no: "Äb praegõst",
  },
} satisfies Strings<typeof ja>;
