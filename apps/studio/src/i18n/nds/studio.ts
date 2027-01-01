import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Gah live vun dien Desktop ut!",
    lead: "Laat dien Stream neven OBS löpen un holl den Chat in’t Oog. Mäll di mit dien Tokuly-Konto an, üm antofangen.",
    start: "Mit dien Browser anmellen",
    starting: "Warrt praat maakt…",
    codeTitle: "Bestätig dissen Code in dien Browser",
    codeLead:
      "Dien Browser maakt Tokuly sien Bestätigungs-Siet apen. Wenn dor de sülve Code steiht, drück op “Toestimmen”.",
    codeLabel: "Bestätigungscode",
    openAgain: "Browser nochmaal apenmaken",
    copyLink: "Link koperen",
    linkCopied: "Link kopeert!",
    waiting: "Wi töövt op dien Bestätigung…",
    expiresIn: "Löpt in {{minutes}} min af",
    cancel: "Afbreken",
    denied: "Dat Anmellen is afwiest worrn. Wenn du dat sülvst anfungen hest, versöök dat nochmaal.",
    expired: "De Code is aflopen. Fang bitte nochmaal an.",
    failed: "Kunn sik nich anmellen. Prööv dien Verbinnen un versöök dat nochmaal.",
    notRemembered:
      "De Slötelbund vun dissen Computer is nich verfügbar, dorüm musst du dat nächste Mol wedder anmellen.",
    safety: "Deel den Code nienich. Blots dien egen Browser mellt di an.",
  },
  server: {
    title: "Welken Server?",
    lead: "Jeden kann en Tokuly-Server bedrieven. Gev de Adress vun dien Server in (t.B. tokuly.example).",
    label: "Server-Adress",
    submit: "Mit dissen Server verbinnen",
    checking: "De Server warrt pröövt…",
    change: "Server wesseln",
    back: "Torüch",
    invalid:
      "Dat sütt nich ut as en Adress. Gev se in as tokuly.example oder https://tokuly.example.",
    insecure: "Blots https-Servers köönt bruukt warrn. Prööv, dat de Adress mit https:// anfängt.",
    unreachable:
      "Kunn den Server nich erreichen. Prööv, dat de Adress vun en Tokuly-Server is un du online büst.",
    notTokuly: "Dat schient keen Tokuly-Server to sien. Prööv de Adress.",
    notKept: "Kunn den Server nich sekern. Start de App nochmaal un versöök dat wedder.",
  },
  views: {
    label: "Ansichten",
  },
  overlays: {
    urlHidden: "(versteken — drück op wiesen, üm dat to sehn)",
    previewLead:
      "Nadem du dat sekert hest, wiest dat dissen Widget so as OBS dat wiest. Test-Alarms warrt hier ok wiest.",
    previewElsewhere:
      "De URL vun dissen Widget wiest op en annern Steed as den Server, den du utwählt hest, dorüm warrt se hier nich wiest.",
  },
  account: {
    signOut: "Afmellen",
    signedInAs: "Anmellt as {{name}}",
  },
  streams: {
    title: "Streams",
    empty: "Noch keen Streams. Fang een an mit “Stream anleggen”!",
    noChannelTitle: "Legg eerst en Kanal an!",
    noChannelBody: "Du geihst vun en Kanal ut live. Dat duert 30 Sekunnen op’t Web.",
    openWeb: "Op’t Web anleggen",
    reload: "Wedder laden",
    pick: "Wähl en Stream links ut",
    pickLead: "Sien Stream-Slötel, Chat un Live-Tallen warrt hier wiest.",
  },
  monitor: {
    title: "Wat de Tokiekers to sehn kriegt",
    lead: "Wi speelt dat vun’n Medienserver op de sülve Oort af, as de Tokiekers dat doot. Prööv, ob Bild un Toon ankommt un wo wied se achterher sünd.",
    connecting: "Wi töövt op dat Bild…",
    transport: "Afspeelmodus",
    webrtc: "Lütt Latenz (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "De Tokiekers kiekt mit lütte Latenz",
    viewersHls: "De Tokiekers kiekt över HLS",
  },
  archive: {
    title: "Archiv",
    readyLead: "Kiek dat op’t Web an, mit den Chat nevenan, de nochmaal afspelt warrt.",
    watch: "Dat Archiv ankieken",
    none: 'Disse Stream hett keen Archiv ("Archiv beholen" was ut, oder dat is nix opnahmen worrn).',
  },
  create: {
    title: "Stream anleggen",
    titleLabel: "Titel",
    schedule: "För later planen",
    when: "Fangt an",
    submit: "Stream anleggen",
    submitScheduled: "Stream planen",
  },
  edit: {
    audienceOnWeb: "Dit Publikum (en Krink, enge Frünnen) warrt op’t Web ännert.",
  },
  publish: {
    methodLead: "Gah direkt vun disse App ut live, oder bruuk OBS oder en annern Encoder.",
    app: "Vun disse App",
    denied: "Kamera- un Mikrofon-Togriep is ut. Prööv de Datenschutz-Instellen vun dien Rechner",
    unsupported: "Dit System kann vun de App ut nich utstrahlen. Bruuk OBS oder en annern Encoder",
    keepOpen:
      "Holl dit Finster apen. Wenn du op en annern Stream wesselt oder de App tomakst, höört dat Senden op.",
  },
  stream: {
    goLive: "Live gahn",
    end: "Stream beennen",
    endConfirm: "Den Stream beennen? De Tokiekers kriegt Bescheed, un dat lett sik nich wedder anfangen.",
    cancel: "Stream afbreken",
    cancelConfirm: "Dissen Stream afbreken? He verschwinnt ut’n Plaan.",
    openPage: "De Ankiek-Siet in dien Browser apenmaken",
  },
  stats: {
    label: "Jüst nu",
    viewers: "Tokiekers",
    peak: "Hööchststand",
    likes: "Likes",
    gifts: "Geschenke",
    giftCoins: "{{formatted}} Münten",
    uptime: "Looptied",
  },
  chat: {
    slowMode: "Langsamen Modus",
    unpin: "Losmaken",
    unpinned: "Losmaakt",
  },
  confirm: {
    yes: "Jo",
    no: "Nich nu",
  },
} satisfies Strings<typeof ja>;
