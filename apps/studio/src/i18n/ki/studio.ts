import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Thiĩ mũoyo kuuma kompyuta yaku!",
    lead: "Hũthĩra studio ũrĩa ũgũthiĩ na OBS na ũrora mĩario. Ingĩra na akaũnti yaku ya Tokuly nĩguo ũambie.",
    start: "Ingĩra na browser yaku",
    starting: "Ĩrĩ kwĩrĩrĩra…",
    codeTitle: "Ĩtĩkĩria koodi ĩno browser-inĩ yaku",
    codeLead:
      "Browser yaku ĩgũhingũra peji ya gũtĩkĩria ya Tokuly. Kana ĩonesa koodi ĩmwe, kĩnya “Ĩtĩkĩria”.",
    codeLabel: "Koodi ya kũmenya atĩ nĩwe",
    openAgain: "Hingũra browser rĩngĩ",
    copyLink: "Kopia kĩohe",
    linkCopied: "Kĩohe nĩyĩkopia!",
    waiting: "Ĩrathĩrĩra ũtĩkĩri waku…",
    expiresIn: "Nĩgũthĩĩte thutha wa ndakĩka {{minutes}}",
    cancel: "Ũrahi",
    denied: "Kũingĩra nĩgwaregire. Kana nĩwe wambĩrĩrie, gerera rĩngĩ.",
    expired: "Koodi nĩyathĩĩte. Ambia rĩngĩ.",
    failed: "Ndĩngaingĩra. Rora kĩndũ kĩaku na ũgerere rĩngĩ.",
    notRemembered:
      "Kĩhingĩro kia kompyuta ĩno ndĩrĩho, nĩ ũndũ ũcio ũgũcooka kũingĩra rĩngĩ.",
    safety: "Ndũkamũhe mũndũ koodi ĩno. Browser yaku mwene o ĩgũkũingĩra.",
  },
  server: {
    title: "Server ĩrĩkũ?",
    lead: "Mũndũ o wothe angathondeka server ya Tokuly. Andĩka adresi ya yaku (ta tokuly.example).",
    label: "Adresi ya server",
    submit: "Cookania na server ĩno",
    checking: "Ĩrathĩrĩra server…",
    change: "Hĩndũra server",
    back: "Coka",
    invalid:
      "Gĩkĩ ti adresi. Andĩka ta tokuly.example kana https://tokuly.example.",
    insecure: "O server cia https ciangahũthĩrwo. Rora kana adresi ĩambĩrĩria na https://.",
    unreachable:
      "Ndĩngagĩa na server. Rora kana adresi nĩ ya server ya Tokuly na kana ũrĩ kĩndũ-inĩ.",
    notTokuly: "Gĩkĩ ti server ya Tokuly. Rora adresi.",
    notKept: "Ndĩngaiga server. Hingũra app rĩngĩ na ũgerere.",
  },
  views: {
    label: "Mĩrori",
  },
  overlays: {
    urlHidden: "(Ĩhithĩtio — kĩnya ũonesa nĩguo ũyone)",
    previewLead:
      "Rĩrĩa yĩgĩtio, ĩno ĩgũonesa widget o ũrĩa OBS ĩyona. Mĩmenyithio ya kũgerera nayo ĩgũũka haha.",
    previewElsewhere:
      "URL ya widget ĩno ĩrĩ handũ hana na server ũthuurire, nĩ ũndũ ũcio ndĩyũonesa haha.",
  },
  account: {
    signOut: "Ruta",
    signedInAs: "Nĩwĩingĩrĩte ta {{name}}",
  },
  streams: {
    title: "Mĩoyo",
    empty: "Gũtirĩ mĩoyo. Ambia ũmwe na “Thondeka mũoyo”!",
    noChannelTitle: "Thondeka mũhĩrĩga mbere!",
    noChannelBody: "Ũthiaga mũoyo kuuma mũhĩrĩga. Web-inĩ ĩhũthĩka ndakĩka 30.",
    openWeb: "Thondeka Web-inĩ",
    reload: "Hingũra rĩngĩ",
    pick: "Thuura mũoyo kuuma kũrĩ rũmũ",
    pickLead: "Koodi yayo ya mũoyo, mĩario na mĩmenyithio ya mũoyo ĩgũũka haha.",
  },
  monitor: {
    title: "Kĩrĩa arĩa marora makĩona",
    lead: "Ĩrĩ kũrekĩrwo kuuma server ya media o ũrĩa arĩa marora marekĩra. Rora kana picha na mũgambo ũgũũka, na kahinda kangĩkũhĩrĩra.",
    connecting: "Ĩrathĩrĩra picha…",
    transport: "Ũrĩa ũrekĩrwo",
    webrtc: "Kahinda kĩnini (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Arĩa marora marona na kahinda kĩnini",
    viewersHls: "Arĩa marora marona na HLS",
  },
  archive: {
    title: "Arukibu",
    readyLead: "Rora Web-inĩ, mĩario ĩgĩcookerwo hamwe.",
    watch: "Rora arukibu",
    none: 'Mũoyo ũyũ ndũrĩ arukibu ("Iga arukibu" nĩwahingĩtie, kana gũtirĩ kĩndũ kĩrekĩrwo).',
  },
  create: {
    title: "Thondeka mũoyo",
    titleLabel: "Mũtwe",
    schedule: "Thondeka kahinda ka thutha",
    when: "Ũgũambĩrĩria rĩ",
    submit: "Thondeka mũoyo",
    submitScheduled: "Thondeka kahinda ka mũoyo",
  },
  edit: {
    audienceOnWeb: "Ũmwe wa andũ (kĩcũngĩ, arata a mũno) ũhĩndũragio Web-inĩ.",
  },
  publish: {
    methodLead: "Thiĩ mũoyo o kuuma app ĩno, kana hũthĩra OBS kana encoder ũngĩ.",
    app: "Kuuma app ĩno",
    denied: "Kamera na maikrofoni itĩkĩrĩtio. Rora mĩbango ya ũgitĩri ya kompyuta yaku",
    unsupported: "Kĩndũ gĩkĩ gitinga tũma kuuma app. Hũthĩra OBS kana encoder ũngĩ",
    keepOpen:
      "Tiga dirisha ĩno ĩhingũrĩte. Kana ũthiĩ mũoyo ũngĩ kana ũhinge app, kũtũma gĩgũtĩĩka.",
  },
  stream: {
    goLive: "Thiĩ mũoyo",
    end: "Hinga mũoyo",
    endConfirm: "Hinga mũoyo? Andũ arĩa marora nĩmakũmenyithio, na ndũngacooka kũwũthĩrĩra.",
    cancel: "Ũrahi mũoyo",
    cancelConfirm: "Ũrahi mũoyo ũyũ? Ũgũthĩaga mũtaratara-inĩ wa kahinda.",
    openPage: "Hingũra peji ya kũrora browser-inĩ yaku",
  },
  stats: {
    label: "Rĩu o rĩu",
    viewers: "Marora",
    peak: "Mũnene mũno",
    likes: "Mĩmendi",
    gifts: "Mĩheo",
    giftCoins: "{{formatted}} makoini",
    uptime: "Kahinda ka mũoyo",
  },
  chat: {
    slowMode: "Mũthemba wa kahĩndĩ",
    unpin: "Ruta igũrũ",
    unpinned: "Nĩwarutwo igũrũ",
  },
  confirm: {
    yes: "Nĩĩ",
    no: "Rĩu haha",
  },
} satisfies Strings<typeof ja>;
