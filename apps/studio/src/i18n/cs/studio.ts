import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Začněte vysílat ze svého počítače!",
    lead: "Spusťte vysílání vedle OBS a sledujte chat. Začněte přihlášením ke svému účtu Tokuly.",
    start: "Přihlásit se v prohlížeči",
    starting: "Připravujeme…",
    codeTitle: "Potvrďte tento kód v prohlížeči",
    codeLead:
      "V prohlížeči se otevře stránka Tokuly pro potvrzení. Pokud zobrazí stejný kód, stiskněte „Potvrdit“.",
    codeLabel: "Potvrzovací kód",
    openAgain: "Otevřete prohlížeč znovu",
    copyLink: "Kopírovat odkaz",
    linkCopied: "Odkaz zkopírován!",
    waiting: "Čekáme na vaše potvrzení…",
    expiresIn: "Platnost vypráví za {{minutes}} min",
    cancel: "Zrušit",
    denied: "Přihlášení bylo odmítnuto. Pokud jste ho zahájili sami, zkuste to znovu.",
    expired: "Platnost kódu vypráví. Začněte znovu.",
    failed: "Nepodařilo se přihlásit. Zkontrolujte připojení a zkuste to znovu.",
    notRemembered:
      "Klíčenka tohoto počítače není dostupná, takže se příště budete muset přihlásit znovu.",
    safety: "Kód nikdy nesdílejte. Přihlásit vás může jen váš vlastní prohlížeč.",
  },
  server: {
    title: "Který server?",
    lead: "Server Tokuly může provozovat kdokoli. Zadejte adresu toho vašeho (např. tokuly.example).",
    label: "Adresa serveru",
    submit: "Připojit se k tomuto serveru",
    checking: "Kontrolujeme server…",
    change: "Změnit server",
    back: "Zpět",
    invalid:
      "To nevypadá jako adresa. Zadejte ji ve tvaru tokuly.example nebo https://tokuly.example.",
    insecure: "Pouze servery s https lze použít. Zkontrolujte, zda adresa začíná na https://.",
    unreachable:
      "Server se nepodařilo kontaktovat. Zkontrolujte, zda adresa patří serveru Tokuly a zda jste připojeni k internetu.",
    notTokuly: "Vypadá to, že to není server Tokuly. Zkontrolujte adresu.",
    notKept: "Server se nepodařilo uložit. Restartujte aplikaci a zkuste to znovu.",
  },
  views: {
    label: "Zobrazení",
  },
  overlays: {
    urlHidden: "(skryto — stiskněte Zobrazit pro zobrazení)",
    previewLead:
      "Po uložení se zde widget zobrazí přesně tak, jak ho uvidí OBS. Objeví se zde i testovací upozornění.",
    previewElsewhere:
      "URL tohoto widgetu míří jinam než na server, který jste vybrali, proto se zde nezobrazuje.",
  },
  account: {
    signOut: "Odhlásit se",
    signedInAs: "Přihlášeni jako {{name}}",
  },
  streams: {
    title: "Vysílání",
    empty: "Zatím žádné vysílání. Začněte tlačítkem „Vytvořit vysílání“!",
    noChannelTitle: "Nejprve vytvořte kanál!",
    noChannelBody: "Vysílat můžete z kanálu. Na webu to trvá 30 sekund.",
    openWeb: "Vytvořit ho na webu",
    reload: "Načíst znovu",
    pick: "Vyberte vysílání vlevo",
    pickLead: "Zde se zobrazí jeho klíč vysílání, chat a aktuální údaje.",
  },
  monitor: {
    title: "Co se dostává k divákům",
    lead: "Přehrává se z mediálního serveru stejně, jako si ho přehrávají diváci. Zkontrolujte, zda obraz a zvuk dorazí a jak moc jsou zpožděné.",
    connecting: "Čekáme na obraz…",
    transport: "Přehrávání",
    webrtc: "Nízká latence (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Diváci sledují s nízkou latencí",
    viewersHls: "Diváci sledují přes HLS",
  },
  archive: {
    title: "Archiv",
    readyLead: "Sledujte ho na webu, s přehráním chatu vedle něj.",
    watch: "Sledovat archiv",
    none: 'Toto vysílání nemá archiv ("Ponechat archiv" bylo vypnuté, nebo se nic nenahrálo).',
  },
  create: {
    title: "Vytvořit vysílání",
    titleLabel: "Název",
    schedule: "Naplánovat na později",
    when: "Začíná v",
    submit: "Vytvořit vysílání",
    submitScheduled: "Naplánovat vysílání",
  },
  edit: {
    audienceOnWeb: "Toto publikum (kruh, blízcí přátelé) se mění na webu.",
  },
  publish: {
    methodLead: "Začněte vysílat přímo z této aplikace, nebo použijte OBS či jiný enkodér.",
    app: "Z této aplikace",
    denied: "Přístup k fotoaparátu a mikrofonu je vypnutý. Zkontrolujte nastavení soukromí svého počítače",
    unsupported: "Tento systém nemůže vysílat z aplikace. Použijte OBS nebo jiný enkodér",
    keepOpen:
      "Nechte toto okno otevřené. Přepnutím na jiné vysílání nebo zavřením aplikace se přenos zastaví.",
  },
  stream: {
    goLive: "Začít vysílat",
    end: "Ukončit vysílání",
    endConfirm: "Ukončit vysílání? Diváci budou upozorněni a vysílání nelze obnovit.",
    cancel: "Zrušit vysílání",
    cancelConfirm: "Zrušit toto vysílání? Zmizí z plánu.",
    openPage: "Otevřít stránku sledování v prohlížeči",
  },
  stats: {
    label: "Právě teď",
    viewers: "Sledují",
    peak: "Maximum",
    likes: "Líbí se",
    gifts: "Dary",
    giftCoins: "{{formatted}} mincí",
    uptime: "Doba provozu",
  },
  chat: {
    slowMode: "Pomalý režim",
    unpin: "Odepnout",
    unpinned: "Odepnuto",
  },
  confirm: {
    yes: "Ano",
    no: "Teď ne",
  },
} satisfies Strings<typeof ja>;
