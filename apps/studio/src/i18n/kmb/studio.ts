import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Bhanga direitu kufuma ku komputador yobe!",
    lead: "Bhanga utangiso wobe kani ni OBS, utale bate-papu. Kwingila ni konta yobe ya Tokuly oco ubhange.",
    start: "Kwingila ni browser yobe",
    starting: "Ina kupepela…",
    codeTitle: "Tambula kodi kiki ni browser yobe",
    codeLead:
      "Browser yobe izibula pájina ya kuzibula ya Tokuly. Nga yitalisa kodi yofuwa, bhata “Tambula”.",
    codeLabel: "Kodi ya kukonfirma",
    openAgain: "Zibula browser diaka",
    copyLink: "Kopia link",
    linkCopied: "Link ikopwa!",
    waiting: "Ina kukala kuzibula kobe…",
    expiresIn: "Imana mu {{minutes}} min",
    cancel: "Kubhena",
    denied: "Kwingila kwalekwa. Nga obe mwene wabhanga, xingila diaka.",
    expired: "Kodi yamanene. Bhanga diaka.",
    failed: "Kana kwingila. Tala conexão yobe, ni uxingila diaka.",
    notRemembered:
      "Chaveiro ya komputador kiki kana kumonika, oco obe ukala ni kwingila diaka mu ntangu ya kulanda.",
    safety: "Kana ukaba kodi kiki. Browser yobe mwene i kwingisa obe.",
  },
  server: {
    title: "Servidor yengi?",
    lead: "Muthu woso ukala ni kubhanga servidor ya Tokuly. Bhanga aderesu yobe (kala tokuly.example).",
    label: "Aderesu ya servidor",
    submit: "Kukoneta ni servidor kiki",
    checking: "Ina kutala servidor…",
    change: "Bhalula servidor",
    back: "Kubuela",
    invalid:
      "Kiki kana kumonika kala aderesu. Bhanga kala tokuly.example to https://tokuly.example.",
    insecure: "Servidor ni https mwene akala ni kubhanga. Tala aderesu izibuka ni https://.",
    unreachable:
      "Kana kufika ku servidor. Tala aderesu ya servidor ya Tokuly, ni obe wala online.",
    notTokuly: "Kiki kana kumonika kala servidor ya Tokuly. Tala aderesu.",
    notKept: "Kana kubheka servidor. Bhanza aplicasaun diaka, ni uxingila diaka.",
  },
  views: {
    label: "Visualisaun",
  },
  overlays: {
    urlHidden: "(kisungwa — bhata kumonisa oco ukimona)",
    previewLead:
      "Kyoso kibheka, kiki kumonisa widget kala OBS ukimona. Avisu ya testu kumonika kwá diaka.",
    previewElsewhere:
      "URL ya widget kiki yene ku kibala kusu ni servidor wa wosola, oco kana kumonika kwá.",
  },
  account: {
    signOut: "Kuphuma",
    signedInAs: "Kwingila kala {{name}}",
  },
  streams: {
    title: "Transmisaun",
    empty: "Kana transmisaun koko. Bhanga imoxi ni “Bhanga transmisaun”!",
    noChannelTitle: "Bhanga kanalu kusukela!",
    noChannelBody: "Kubhanga direitu kufuma ku kanalu. Kikala ni 30 segundu mu web.",
    openWeb: "Bhanga imoxi mu web",
    reload: "Kukarregar diaka",
    pick: "Sola transmisaun ku esquerda",
    pickLead: "Kodi ya transmisaun, bate-papu ni númeru ya direitu kumonika kwá.",
  },
  monitor: {
    title: "Kya atala katambula",
    lead: "Itangiswa kufuma ku servidor ya midia, kala atala ikitanga. Tala fote ni somu afika, ni ntangu yavatamba.",
    connecting: "Ina kukala ni fote…",
    transport: "Kutangisa",
    webrtc: "Latensia ya kuxepa (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Atala amona ni latensia ya kuxepa",
    viewersHls: "Atala amona mu HLS",
  },
  archive: {
    title: "Arquivu",
    readyLead: "Mona iu mu web, ni bate-papu watangiswa diaka kani ni iu.",
    watch: "Mona arquivu",
    none: 'Transmisaun kiki kana arquivu ("Kubheka arquivu" wazibikwa, to kana kima kya kugrava).',
  },
  create: {
    title: "Bhanga transmisaun",
    titleLabel: "Títulu",
    schedule: "Bhanga ntangu ya kulanda",
    when: "Ntangu ya kubhanga",
    submit: "Bhanga transmisaun",
    submitScheduled: "Bhanga ntangu ya transmisaun",
  },
  edit: {
    audienceOnWeb: "Athu a kumona (kisanga, akamba a pene) abhalulwa mu web.",
  },
  publish: {
    methodLead: "Bhanga direitu kufuma ku aplicasaun kiki, to uze OBS to kodifikador yusu.",
    app: "Kufuma ku aplicasaun kiki",
    denied: "Kuzibula kámara ni microfone kwazibikwa. Tala configuraun ya privacidade ya komputador yobe",
    unsupported: "Sistema kiki ka kala ni kubhanga transmisaun kufuma ku aplicasaun. Uze OBS to kodifikador yusu",
    keepOpen:
      "Leka janela kiki kizibuka. Kutroka ku transmisaun yusu to kuzibika aplicasaun kuleka kutuma.",
  },
  stream: {
    goLive: "Bhanga direitu",
    end: "Mana transmisaun",
    endConfirm: "Mana transmisaun? Atala azebiswa, ni kana kubhanza diaka.",
    cancel: "Kubhena transmisaun",
    cancelConfirm: "Kubhena transmisaun kiki? Yabtula mu ntangu ya kubhanga.",
    openPage: "Zibula pájina ya kumona ni browser yobe",
  },
  stats: {
    label: "Kala-kala",
    viewers: "Atala",
    peak: "Maximu",
    likes: "Kuzola",
    gifts: "Prezentu",
    giftCoins: "{{formatted}} moedas",
    uptime: "Ntangu ya transmisaun",
  },
  chat: {
    slowMode: "Modu lentu",
    unpin: "Kubtula pinu",
    unpinned: "Pinu yabtulwa",
  },
  confirm: {
    yes: "Ki",
    no: "Kana kala-kala",
  },
} satisfies Strings<typeof ja>;
