import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Anza kutangaza moja kwa moja kutoka kwenye kompyuta yako!",
    lead: "Endesha mtiririko wako pamoja na OBS na ufuatilie gumzo. Ingia kwa akaunti yako ya Tokuly ili kuanza.",
    start: "Ingia kupitia kivinjari chako",
    starting: "Inajiandaa…",
    codeTitle: "Idhinisha msimbo huu kwenye kivinjari chako",
    codeLead:
      "Kivinjari chako kitafungua ukurasa wa idhini wa Tokuly. Ikionyesha msimbo uleule, bonyeza “Idhinisha”.",
    codeLabel: "Msimbo wa uthibitisho",
    openAgain: "Fungua kivinjari tena",
    copyLink: "Nakili kiungo",
    linkCopied: "Kiungo kimenakiliwa!",
    waiting: "Inasubiri idhini yako…",
    expiresIn: "Inaisha baada ya dakika {{minutes}}",
    cancel: "Ghairi",
    denied: "Kuingia kumekataliwa. Ikiwa ulianzisha mwenyewe, jaribu tena.",
    expired: "Msimbo umeisha muda. Tafadhali anza tena.",
    failed: "Imeshindwa kuingia. Angalia muunganisho wako na ujaribu tena.",
    notRemembered:
      "Keychain ya kompyuta hii haipatikani, kwa hivyo utahitaji kuingia tena wakati ujao.",
    safety: "Usiwahi kushiriki msimbo. Kivinjari chako tu ndicho kinachokuingiza.",
  },
  server: {
    title: "Seva gani?",
    lead: "Yeyote anaweza kuendesha seva ya Tokuly. Weka anwani ya yako (kwa mfano tokuly.example).",
    label: "Anwani ya seva",
    submit: "Unganisha kwenye seva hii",
    checking: "Inakagua seva…",
    change: "Badilisha seva",
    back: "Rudi",
    invalid:
      "Hii haionekani kama anwani. Iweke kama tokuly.example au https://tokuly.example.",
    insecure: "Seva za https pekee ndizo zinazoweza kutumika. Hakikisha anwani inaanza na https://.",
    unreachable:
      "Imeshindwa kufikia seva. Hakikisha anwani ni ya seva ya Tokuly na uko mtandaoni.",
    notTokuly: "Hii haionekani kuwa seva ya Tokuly. Angalia anwani.",
    notKept: "Imeshindwa kuhifadhi seva. Anzisha upya programu na ujaribu tena.",
  },
  views: {
    label: "Mionekano",
  },
  overlays: {
    urlHidden: "(imefichwa — bonyeza onyesha ili kuiona)",
    previewLead:
      "Ukishahifadhi, hii itaonyesha wijeti kama itakavyoonekana kwenye OBS. Arifa za majaribio pia zitaonekana hapa.",
    previewElsewhere:
      "URL ya wijeti hii inaelekeza kwenye seva tofauti na uliyochagua, kwa hivyo haionyeshwi hapa.",
  },
  account: {
    signOut: "Toka",
    signedInAs: "Umeingia kama {{name}}",
  },
  streams: {
    title: "Mitiririko",
    empty: "Bado hakuna mitiririko. Anza moja kwa “Unda mtiririko”!",
    noChannelTitle: "Tengeneza chaneli kwanza!",
    noChannelBody: "Unatangaza moja kwa moja kutoka kwenye chaneli. Inachukua sekunde 30 kwenye wavuti.",
    openWeb: "Tengeneza moja kwenye wavuti",
    reload: "Pakia tena",
    pick: "Chagua mtiririko upande wa kushoto",
    pickLead: "Ufunguo wake wa mtiririko, gumzo na takwimu za moja kwa moja zitaonekana hapa.",
  },
  monitor: {
    title: "Watazamaji wanachopata",
    lead: "Inachezwa kutoka seva ya midia kama watazamaji wanavyocheza. Hakikisha picha na sauti vinafika, na ni kwa kiasi gani vinachelewa.",
    connecting: "Inasubiri picha…",
    transport: "Uchezaji",
    webrtc: "Muda mfupi wa kuchelewa (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Watazamaji wanatazama kwa muda mfupi wa kuchelewa",
    viewersHls: "Watazamaji wanatazama kupitia HLS",
  },
  archive: {
    title: "Kumbukumbu",
    readyLead: "Itazame kwenye wavuti, na gumzo likichezwa pembeni yake.",
    watch: "Tazama kumbukumbu",
    none: 'Mtiririko huu hauna kumbukumbu ("Hifadhi kumbukumbu" ilikuwa imezimwa, au hakuna kilichorekodiwa).',
  },
  create: {
    title: "Unda mtiririko",
    titleLabel: "Kichwa",
    schedule: "Panga kwa baadaye",
    when: "Unaanza saa",
    submit: "Unda mtiririko",
    submitScheduled: "Panga mtiririko",
  },
  edit: {
    audienceOnWeb: "Hadhira hii (mzunguko, marafiki wa karibu) hubadilishwa kwenye wavuti.",
  },
  publish: {
    methodLead: "Tangaza moja kwa moja kutoka programu hii, au tumia OBS au kisimbaji kingine.",
    app: "Kutoka programu hii",
    denied: "Ruhusa ya kamera na maikrofoni imezimwa. Angalia mipangilio ya faragha ya kompyuta yako",
    unsupported: "Mfumo huu hauwezi kutangaza kutoka kwenye programu. Tumia OBS au kisimbaji kingine",
    keepOpen:
      "Weka dirisha hili wazi. Kubadili mtiririko mwingine au kufunga programu kutasimamisha utumaji.",
  },
  stream: {
    goLive: "Anza moja kwa moja",
    end: "Maliza mtiririko",
    endConfirm: "Kumaliza mtiririko? Watazamaji wataarifiwa, na haiwezi kuendelea tena.",
    cancel: "Ghairi mtiririko",
    cancelConfirm: "Ghairi mtiririko huu? Utatoka kwenye ratiba.",
    openPage: "Fungua ukurasa wa kutazama kwenye kivinjari chako",
  },
  stats: {
    label: "Sasa hivi",
    viewers: "Wanaotazama",
    peak: "Kilele",
    likes: "Likes",
    gifts: "Zawadi",
    giftCoins: "Sarafu {{formatted}}",
    uptime: "Muda wa utangazaji",
  },
  chat: {
    slowMode: "Hali ya polepole",
    unpin: "Ondoa bandiko",
    unpinned: "Bandiko limeondolewa",
  },
  confirm: {
    yes: "Ndiyo",
    no: "Sio sasa",
  },
} as const satisfies Strings<typeof ja>;
