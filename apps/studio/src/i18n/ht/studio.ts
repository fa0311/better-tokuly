import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Pase an dirèk depi sou òdinatè w!",
    lead: "Fè difizyon ou bò kote OBS epi veye chat la. Konekte ak kont Tokuly ou pou w kòmanse.",
    start: "Konekte ak navigatè w la",
    starting: "Ap prepare…",
    codeTitle: "Apwouve kòd sa a nan navigatè w la",
    codeLead:
      "Navigatè w la ap louvri paj apwobasyon Tokuly a. Si li montre menm kòd la, peze “Apwouve”.",
    codeLabel: "Kòd konfimasyon",
    openAgain: "Louvri navigatè a ankò",
    copyLink: "Kopye lyen an",
    linkCopied: "Lyen an kopye!",
    waiting: "Ap tann apwobasyon w…",
    expiresIn: "Ekspire nan {{minutes}} min",
    cancel: "Anile",
    denied: "Koneksyon an te refize. Si se ou menm ki te kòmanse l, eseye ankò.",
    expired: "Kòd la ekspire. Tanpri kòmanse ankò.",
    failed: "Pa t kapab konekte. Tcheke koneksyon w epi eseye ankò.",
    notRemembered:
      "Kès kle òdinatè sa a pa disponib, donk w ap bezwen konekte ankò pwochen fwa.",
    safety: "Pa janm pataje kòd la. Se sèlman navigatè w la ki ka konekte w.",
  },
  server: {
    title: "Ki sèvè?",
    lead: "Nenpòt moun ka gen yon sèvè Tokuly. Antre adrès sèvè w la (pa egzamp tokuly.example).",
    label: "Adrès sèvè a",
    submit: "Konekte ak sèvè sa a",
    checking: "Ap tcheke sèvè a…",
    change: "Chanje sèvè",
    back: "Retounen",
    invalid:
      "Sa a pa sanble yon adrès. Antre l tankou tokuly.example oswa https://tokuly.example.",
    insecure: "Se sèlman sèvè https yo ki ka itilize. Tcheke ke adrès la kòmanse ak https://.",
    unreachable:
      "Pa t ka rive jwenn sèvè a. Tcheke ke adrès la se pou yon sèvè Tokuly epi ke w konekte sou entènèt.",
    notTokuly: "Sa a pa sanble yon sèvè Tokuly. Tcheke adrès la.",
    notKept: "Pa t ka anrejistre sèvè a. Rekòmanse aplikasyon an epi eseye ankò.",
  },
  views: {
    label: "Afichaj",
  },
  overlays: {
    urlHidden: "(kache — peze montre pou wè l)",
    previewLead:
      "Yon fwa anrejistre, sa a montre widget la egzakteman jan OBS ap montre l. Alèt tès yo parèt isit la tou.",
    previewElsewhere:
      "URL widget sa a pwen nan yon lòt kote ki pa sèvè w te chwazi a, donk li pa parèt isit la.",
  },
  account: {
    signOut: "Dekonekte",
    signedInAs: "Konekte kòm {{name}}",
  },
  streams: {
    title: "Difizyon",
    empty: "Pa gen difizyon ankò. Kòmanse youn ak “Kreye difizyon”!",
    noChannelTitle: "Kreye yon chanèl anvan!",
    noChannelBody: "Ou pase an dirèk nan yon chanèl. Li pran 30 segonn sou vèsyon entènèt la.",
    openWeb: "Kreye youn sou vèsyon entènèt la",
    reload: "Chaje ankò",
    pick: "Chwazi yon difizyon sou bò gòch la",
    pickLead: "Kle difizyon an, chat la ak chif an dirèk yo ap parèt isit la.",
  },
  monitor: {
    title: "Sa moun k ap gade yo resevwa",
    lead: "Li jwe soti nan sèvè medya a menm jan moun k ap gade yo jwe l. Tcheke ke imaj la ak son an rive, epi konbyen yo an reta.",
    connecting: "Ap tann imaj la…",
    transport: "Lektur",
    webrtc: "Ti reta (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Moun k ap gade yo gade ak ti reta",
    viewersHls: "Moun k ap gade yo gade atravè HLS",
  },
  archive: {
    title: "Achiv",
    readyLead: "Gade l sou vèsyon entènèt la, ak chat la ki jwe ankò bò kote l.",
    watch: "Gade achiv la",
    none: 'Difizyon sa a pa gen achiv ("Kenbe yon achiv" te fèmen, oswa pa te gen anyen ki anrejistre).',
  },
  create: {
    title: "Kreye difizyon",
    titleLabel: "Tit",
    schedule: "Pwograme pou pita",
    when: "Kòmanse nan",
    submit: "Kreye difizyon",
    submitScheduled: "Pwograme difizyon an",
  },
  edit: {
    audienceOnWeb: "Odyans sa a (yon sèk, zanmi pwòch) chanje sou vèsyon entènèt la.",
  },
  publish: {
    methodLead: "Pase an dirèk dirèkteman nan aplikasyon sa a, oswa itilize OBS oswa yon lòt pwogram kodaj.",
    app: "Nan aplikasyon sa a",
    denied: "Aksè kamera ak mikwofòn nan fèmen. Tcheke paramèt konfidansyalite òdinatè w la",
    unsupported: "Sistèm sa a pa ka difize nan aplikasyon an. Itilize OBS oswa yon lòt pwogram kodaj",
    keepOpen:
      "Kenbe fenèt sa a ouvri. Chanje nan yon lòt difizyon oswa fèmen aplikasyon an ap sispann voye a.",
  },
  stream: {
    goLive: "Pase an dirèk",
    end: "Fini difizyon an",
    endConfirm: "Fini difizyon an? Yo avèti moun k ap gade yo, epi li pa ka rekòmanse.",
    cancel: "Anile difizyon an",
    cancelConfirm: "Anile difizyon sa a? Li ap soti nan planifikasyon an.",
    openPage: "Louvri paj gade a nan navigatè w la",
  },
  stats: {
    label: "Kounye a",
    viewers: "Moun k ap gade",
    peak: "Pik",
    likes: "Renmen",
    gifts: "Kado",
    giftCoins: "{{formatted}} koin",
    uptime: "Dire difizyon",
  },
  chat: {
    slowMode: "Mòd dousman",
    unpin: "Retire pwen an",
    unpinned: "Pwen an retire",
  },
  confirm: {
    yes: "Wi",
    no: "Pa kounye a",
  },
} satisfies Strings<typeof ja>;
