import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Gang live vo dim Desktop us!",
    lead: "Lass din Stream näbe OBS laufe und behalt de Chat im Aug. Mäld dich mit dim Tokuly-Konto aa, zum aafange.",
    start: "Mit dim Browser amälde",
    starting: "Wird vorbereitet…",
    codeTitle: "Bestätig dä Code i dim Browser",
    codeLead:
      "Din Browser öffnet d'Bestätigungs-Siite vo Tokuly. Wenn er dä gliich Code zeigt, drück “Bestätige”.",
    codeLabel: "Bestätigungscode",
    openAgain: "Browser nomal öffne",
    copyLink: "Link kopiere",
    linkCopied: "Link kopiert!",
    waiting: "Warte uf dini Bestätigung…",
    expiresIn: "Lauft i {{minutes}} Min ab",
    cancel: "Abbräche",
    denied: "D'Ameldig isch abglehnt worde. Falls du sie sälber agfange hesch, versuech's nomal.",
    expired: "Dä Code isch abgloffe. Bitte fang nomal aa.",
    failed: "D'Ameldig het nöd klappt. Prüef dini Verbindung und versuech's nomal.",
    notRemembered:
      "De Schlüsselbund vo däm Computer isch nöd verfüegbar, drum muesch dich nächstes Mol wieder amälde.",
    safety: "Teil dä Code nie. Nur mit dim eigene Browser chasch dich amälde.",
  },
  server: {
    title: "Wele Server?",
    lead: "Jede cha en Tokuly-Server betriibe. Gib d'Adräss vo dimene ii (zum Bispil tokuly.example).",
    label: "Serveradräss",
    submit: "Mit däm Server verbinde",
    checking: "Server wird prüeft…",
    change: "Server wächsle",
    back: "Zrugg",
    invalid:
      "Das gseht us wie kei Adräss. Gib's wie tokuly.example oder https://tokuly.example ii.",
    insecure: "Nur https-Server chönd bruucht werde. Prüef, dass d'Adräss mit https:// aafangt.",
    unreachable:
      "De Server het nöd chönne erreiicht werde. Prüef, dass d'Adräss zu eme Tokuly-Server ghört und dass du online bisch.",
    notTokuly: "Das schint kei Tokuly-Server z si. Prüef d'Adräss.",
    notKept: "De Server het nöd chönne gspeicheret werde. Start d'App nomal und versuech's wider.",
  },
  views: {
    label: "Aasichte",
  },
  overlays: {
    urlHidden: "(versteckt — drück zeige, zum's z gseh)",
    previewLead:
      "Nach em Speichere zeigt das s'Widget genau so, wie OBS es zeigt. Test-Alerts erschined au da.",
    previewElsewhere:
      "D'URL vo däm Widget zeigt uf en andere Ort als de Server, wo du usgwählt hesch, drum wird's da nöd zeigt.",
  },
  account: {
    signOut: "Abmälde",
    signedInAs: "Aagmäldet als {{name}}",
  },
  streams: {
    title: "Streams",
    empty: "No kei Streams. Mach eine mit “Stream erstelle”!",
    noChannelTitle: "Mach zerscht en Kanal!",
    noChannelBody: "Von eme Kanal us gosch live. Im Web gaht das i 30 Sekunde.",
    openWeb: "Mach eine im Web",
    reload: "Nomal lade",
    pick: "Wähl links en Stream us",
    pickLead: "Si Stream-Schlüssel, de Chat und d'Live-Zahle erschinend da.",
  },
  monitor: {
    title: "Was d'Zueschauer gsehnd",
    lead: "Wird vom Medie-Server abgspielt, genau wie d'Zueschauer es abspieled. Prüef, ob Bild und Ton aa chömed und wie wyt si hinterhär sind.",
    connecting: "Warte uf s'Bild…",
    transport: "Widergab",
    webrtc: "Nideri Latenz (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "D'Zueschauer luege mit niderer Latenz zue",
    viewersHls: "D'Zueschauer luege über HLS zue",
  },
  archive: {
    title: "Archiv",
    readyLead: "Lueg's im Web, mit em Chat näbedra, wo no emal abgspielt wird.",
    watch: "Archiv aaluege",
    none: 'Dä Stream het kei Archiv ("Archiv bhalte" isch us gsi, oder es isch nüt ufzeichnet worde).',
  },
  create: {
    title: "Stream erstelle",
    titleLabel: "Titel",
    schedule: "Für spöter plane",
    when: "Startet am",
    submit: "Stream erstelle",
    submitScheduled: "Stream plane",
  },
  edit: {
    audienceOnWeb: "Das Publikum (en Kreis, engi Fründe) wird im Web gänderet.",
  },
  publish: {
    methodLead: "Gang direkt vo där App us live, oder bruuch OBS oder en andere Encoder.",
    app: "Vo där App us",
    denied: "Kamera und Mikrofon sind us. Prüef d'Privatsphäre-Iistellige vo dim Computer",
    unsupported: "Das System cha nöd vo de App us sende. Bruuch OBS oder en andere Encoder",
    keepOpen:
      "Lass das Fänster offe. Wänn du zu eme andere Stream wächslet oder d'App schliessisch, wird s'Sende gstoppt.",
  },
  stream: {
    goLive: "Live gah",
    end: "Stream beände",
    endConfirm: "Dä Stream beände? D'Zueschauer wärded informiert, und er cha nöd wiiter gmacht werde.",
    cancel: "Stream abbräche",
    cancelConfirm: "Dä Stream abbräche? Er verschwindet us em Terminplan.",
    openPage: "D'Aalueh-Siite im Browser öffne",
  },
  stats: {
    label: "Grad jetzt",
    viewers: "Luege zue",
    peak: "Spitze",
    likes: "Gfalle",
    gifts: "Geschenk",
    giftCoins: "{{formatted}} Coins",
    uptime: "Laufziit",
  },
  chat: {
    slowMode: "Langsam-Modus",
    unpin: "Aheftung löse",
    unpinned: "Aheftung glöst",
  },
  confirm: {
    yes: "Ja",
    no: "Nöd jetzt",
  },
} satisfies Strings<typeof ja>;
