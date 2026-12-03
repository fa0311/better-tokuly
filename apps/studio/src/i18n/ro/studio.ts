import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Transmite live de pe desktop!",
    lead: "Rulează transmisiunea alături de OBS și ține chatul sub observație. Conectează-te cu contul tău Tokuly pentru a începe.",
    start: "Conectează-te din browser",
    starting: "Se pregătește…",
    codeTitle: "Aprobă acest cod în browser",
    codeLead:
      "Browserul tău deschide pagina de aprobare Tokuly. Dacă afișează același cod, apasă „Aprobă”.",
    codeLabel: "Cod de confirmare",
    openAgain: "Deschide din nou browserul",
    copyLink: "Copiază linkul",
    linkCopied: "Link copiat!",
    waiting: "Așteptăm aprobarea ta…",
    expiresIn: "Expiră în {{minutes}} min",
    cancel: "Anulează",
    denied: "Conectarea a fost refuzată. Dacă tu ai inițiat-o, încearcă din nou.",
    expired: "Codul a expirat. Te rugăm să începi din nou.",
    failed: "Conectarea nu a reușit. Verifică conexiunea și încearcă din nou.",
    notRemembered:
      "Iarul de chei al acestui computer nu este disponibil, așa că va trebui să te conectezi din nou data viitoare.",
    safety: "Nu împărtăși codul cu nimeni. Doar propriul tău browser te poate conecta.",
  },
  server: {
    title: "Ce server?",
    lead: "Oricine poate găzdui un server Tokuly. Introdu adresa celui pe care îl folosești (de exemplu tokuly.example).",
    label: "Adresa serverului",
    submit: "Conectează-te la acest server",
    checking: "Se verifică serverul…",
    change: "Schimbă serverul",
    back: "Înapoi",
    invalid:
      "Asta nu pare o adresă. Introdu-o ca tokuly.example sau https://tokuly.example.",
    insecure: "Pot fi folosite doar serverele https. Verifică dacă adresa începe cu https://.",
    unreachable:
      "Serverul nu a putut fi contactat. Verifică dacă adresa este a unui server Tokuly și dacă ești online.",
    notTokuly: "Se pare că acesta nu este un server Tokuly. Verifică adresa.",
    notKept: "Serverul nu a putut fi salvat. Repornește aplicația și încearcă din nou.",
  },
  views: {
    label: "Vizualizări",
  },
  overlays: {
    urlHidden: "(ascuns — apasă „arată” ca să îl vezi)",
    previewLead:
      "După salvare, aici vezi widgetul exact așa cum va apărea în OBS. Și alertele de test apar aici.",
    previewElsewhere:
      "URL-ul acestui widget indică altă locație decât serverul ales, așa că nu este afișat aici.",
  },
  account: {
    signOut: "Deconectează-te",
    signedInAs: "Conectat ca {{name}}",
  },
  streams: {
    title: "Transmisiuni",
    empty: "Nicio transmisiune încă. Începe una cu „Creează transmisiune”!",
    noChannelTitle: "Creează mai întâi un canal!",
    noChannelBody: "Transmisiunile live pornesc dintr-un canal. Pe web durează 30 de secunde.",
    openWeb: "Creează unul pe web",
    reload: "Încarcă din nou",
    pick: "Alege o transmisiune în stânga",
    pickLead: "Cheia de transmisiune, chatul și cifrele live apar aici.",
  },
  monitor: {
    title: "Ce primesc spectatorii",
    lead: "Redat de pe serverul media exact ca pentru spectatori. Verifică dacă imaginea și sunetul ajung și cu cât sunt întârziate.",
    connecting: "Așteptăm imaginea…",
    transport: "Redare",
    webrtc: "Latență scăzută (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Spectatorii urmăresc cu latență scăzută",
    viewersHls: "Spectatorii urmăresc prin HLS",
  },
  archive: {
    title: "Arhivă",
    readyLead: "Urmărește-o pe web, cu chatul redat alături.",
    watch: "Urmărește arhiva",
    none: "Această transmisiune nu are arhivă („Păstrează o arhivă” era dezactivat sau nu s-a înregistrat nimic).",
  },
  create: {
    title: "Creează transmisiune",
    titleLabel: "Titlu",
    schedule: "Programează pentru mai târziu",
    when: "Începe la",
    submit: "Creează transmisiune",
    submitScheduled: "Programează transmisiunea",
  },
  edit: {
    audienceOnWeb: "Această audiență (un cerc, prieteni apropiați) se modifică pe web.",
  },
  publish: {
    methodLead: "Transmite live direct din această aplicație sau folosește OBS ori alt encoder.",
    app: "Din această aplicație",
    denied: "Accesul la cameră și microfon este dezactivat. Verifică setările de confidențialitate ale computerului",
    unsupported: "Acest sistem nu poate transmite din aplicație. Folosește OBS sau alt encoder",
    keepOpen:
      "Lasă această fereastră deschisă. Dacă treci la altă transmisiune sau închizi aplicația, transmiterea se oprește.",
  },
  stream: {
    goLive: "Pornește live",
    end: "Încheie transmisiunea",
    endConfirm: "Închei transmisiunea? Spectatorii vor fi anunțați și nu poate fi reluată.",
    cancel: "Anulează transmisiunea",
    cancelConfirm: "Anulezi această transmisiune? Va fi eliminată din program.",
    openPage: "Deschide pagina de vizionare în browser",
  },
  stats: {
    label: "Chiar acum",
    viewers: "Urmăresc",
    peak: "Maxim",
    likes: "Apreciieri",
    gifts: "Cadouri",
    giftCoins: "{{formatted}} monede",
    uptime: "Durata transmisiunii",
  },
  chat: {
    slowMode: "Mod lent",
    unpin: "Anulează fixarea",
    unpinned: "Fixare anulată",
  },
  confirm: {
    yes: "Da",
    no: "Nu acum",
  },
} satisfies Strings<typeof ja>;
