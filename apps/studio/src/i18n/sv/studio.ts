import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Sänd live från din dator!",
    lead: "Kör din stream bredvid OBS och håll koll på chatten. Logga in med ditt Tokuly-konto för att börja.",
    start: "Logga in med din webbläsare",
    starting: "Förbereder…",
    codeTitle: "Godkänn den här koden i din webbläsare",
    codeLead:
      "Din webbläsare öppnar Tokulys godkännandesida. Om samma kod visas där trycker du på ”Godkänn”.",
    codeLabel: "Bekräftelsekod",
    openAgain: "Öppna webbläsaren igen",
    copyLink: "Kopiera länk",
    linkCopied: "Länk kopierad!",
    waiting: "Väntar på ditt godkännande…",
    expiresIn: "Går ut om {{minutes}} min",
    cancel: "Avbryt",
    denied: "Inloggningen nekades. Om du startade den själv, försök igen.",
    expired: "Koden har gått ut. Börja om, tack.",
    failed: "Kunde inte logga in. Kontrollera uppkopplingen och försök igen.",
    notRemembered:
      "Datorns nyckelring är inte tillgänglig, så du behöver logga in igen nästa gång.",
    safety: "Dela aldrig koden. Bara din egen webbläsare loggar in dig.",
  },
  server: {
    title: "Vilken server?",
    lead: "Vem som helst kan starta en Tokuly-server. Ange adressen till din (till exempel tokuly.example).",
    label: "Serveradress",
    submit: "Anslut till den här servern",
    checking: "Kontrollerar servern…",
    change: "Byt server",
    back: "Tillbaka",
    invalid:
      "Det där ser inte ut som en adress. Ange den som tokuly.example eller https://tokuly.example.",
    insecure: "Bara https-servrar kan användas. Kontrollera att adressen börjar med https://.",
    unreachable:
      "Kunde inte nå servern. Kontrollera att adressen tillhör en Tokuly-server och att du är online.",
    notTokuly: "Detta verkar inte vara en Tokuly-server. Kontrollera adressen.",
    notKept: "Kunde inte spara servern. Starta om appen och försök igen.",
  },
  views: {
    label: "Vyer",
  },
  overlays: {
    urlHidden: "(dold — tryck på visa för att se den)",
    previewLead:
      "När den sparats visas widgeten exakt som den ser ut i OBS. Testaviseringar dyker också upp här.",
    previewElsewhere:
      "Widgetens URL pekar någon annanstans än den server du valde, så den visas inte här.",
  },
  account: {
    signOut: "Logga ut",
    signedInAs: "Inloggad som {{name}}",
  },
  streams: {
    title: "Streams",
    empty: "Inga streams ännu. Starta en med ”Skapa stream”!",
    noChannelTitle: "Skapa en kanal först!",
    noChannelBody: "Du sänder live från en kanal. Det tar 30 sekunder på webben.",
    openWeb: "Skapa en på webben",
    reload: "Ladda igen",
    pick: "Välj en stream till vänster",
    pickLead: "Dess streamnyckel, chatt och siffror visas här.",
  },
  monitor: {
    title: "Vad tittarna får",
    lead: "Spelas från mediaservern på samma sätt som tittarna spelar den. Kontrollera att bild och ljud kommer fram, och hur stor fördröjningen är.",
    connecting: "Väntar på bilden…",
    transport: "Uppspelning",
    webrtc: "Låg fördröjning (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Tittarna ser med låg fördröjning",
    viewersHls: "Tittarna ser via HLS",
  },
  archive: {
    title: "Arkiv",
    readyLead: "Se det på webben, med chatten uppspelad bredvid.",
    watch: "Se arkivet",
    none: 'Den här streamen har inget arkiv ("Spara arkiv" var avstängt, eller inget spelades in).',
  },
  create: {
    title: "Skapa stream",
    titleLabel: "Titel",
    schedule: "Schemalägg för senare",
    when: "Börjar kl.",
    submit: "Skapa stream",
    submitScheduled: "Schemalägg stream",
  },
  edit: {
    audienceOnWeb: "Den här målgruppen (en cirkel, nära vänner) ändras på webben.",
  },
  publish: {
    methodLead: "Sänd live direkt från den här appen, eller använd OBS eller en annan kodare.",
    app: "Från den här appen",
    denied: "Åtkomst till kamera och mikrofon är avstängd. Kontrollera datorns integritetsinställningar",
    unsupported: "Det här systemet kan inte sända från appen. Använd OBS eller en annan kodare",
    keepOpen:
      "Håll det här fönstret öppet. Byter du till en annan stream eller stänger appen stoppas sändningen.",
  },
  stream: {
    goLive: "Starta sändning",
    end: "Avsluta sändning",
    endConfirm: "Avsluta sändningen? Tittarna får veta det och den kan inte återupptas.",
    cancel: "Ställ in stream",
    cancelConfirm: "Ställ in den här streamen? Den tas bort från schemat.",
    openPage: "Öppna visningssidan i din webbläsare",
  },
  stats: {
    label: "Just nu",
    viewers: "Tittar",
    peak: "Topp",
    likes: "Gillanden",
    gifts: "Gåvor",
    giftCoins: "{{formatted}} mynt",
    uptime: "Sändningstid",
  },
  chat: {
    slowMode: "Långsamt läge",
    unpin: "Lossa",
    unpinned: "Lossat",
  },
  confirm: {
    yes: "Ja",
    no: "Inte nu",
  },
} satisfies Strings<typeof ja>;
