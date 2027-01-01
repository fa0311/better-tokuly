import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Közvetíts az asztalodról!",
    lead: "Futtasd a közvetítésed az OBS mellett, és tartsd szemmel a csevegést. Jelentkezz be a Tokuly-fiókoddal a kezdéshez.",
    start: "Bejelentkezés a böngésződdel",
    starting: "Felkészülés…",
    codeTitle: "Hagyd jóvá ezt a kódot a böngésződben",
    codeLead:
      "A böngésződ megnyitja a Tokuly jóváhagyási oldalát. Ha ugyanazt a kódot mutatja, nyomd meg a „Jóváhagyás” gombot.",
    codeLabel: "Megerősítő kód",
    openAgain: "Böngésző újbóli megnyitása",
    copyLink: "Hivatkozás másolása",
    linkCopied: "Hivatkozás másolva!",
    waiting: "Várakozás a jóváhagyásodra…",
    expiresIn: "Lejár {{minutes}} perc múlva",
    cancel: "Mégse",
    denied: "A bejelentkezést elutasították. Ha te magad kezdeményezted, próbáld újra.",
    expired: "A kód lejárt. Kérlek, kezd újra.",
    failed: "Nem sikerült bejelentkezni. Ellenőrizd a kapcsolatod, és próbáld újra.",
    notRemembered:
      "A számítógép kulcstartója nem érhető el, ezért legközelebb újra be kell jelentkezned.",
    safety: "Soha ne oszd meg a kódot. Csak a saját böngésződ jelentkezhet be.",
  },
  server: {
    title: "Melyik kiszolgáló?",
    lead: "Bárki üzemeltethet Tokuly-kiszolgálót. Add meg a sajátod címét (például tokuly.example).",
    label: "Kiszolgáló címe",
    submit: "Kapcsolódás ehhez a kiszolgálóhoz",
    checking: "Kiszolgáló ellenőrzése…",
    change: "Kiszolgáló módosítása",
    back: "Vissza",
    invalid:
      "Ez nem tűnik címnek. Add meg így: tokuly.example vagy https://tokuly.example.",
    insecure: "Csak https-kiszolgálók használhatók. Ellenőrizd, hogy a cím a https:// címmel kezdődik-e.",
    unreachable:
      "Nem sikerült elérni a kiszolgálót. Ellenőrizd, hogy a cím egy Tokuly-kiszolgálóé-e, és hogy online vagy-e.",
    notTokuly: "Ez nem tűnik Tokuly-kiszolgálónak. Ellenőrizd a címet.",
    notKept: "Nem sikerült elmenteni a kiszolgálót. Indítsd újra az alkalmazást, és próbáld újra.",
  },
  views: {
    label: "Nézettség",
  },
  overlays: {
    urlHidden: "(rejtve – nyomd meg a megjelenítést, hogy lásd)",
    previewLead:
      "Mentés után itt láthatod a modult pontosan úgy, ahogyan az OBS-ben megjelenik. A tesztértesítések is itt jelennek meg.",
    previewElsewhere:
      "A modul URL-je egy másik kiszolgálóra mutat, mint amelyiket kiválasztottad, ezért itt nem jelenik meg.",
  },
  account: {
    signOut: "Kijelentkezés",
    signedInAs: "Bejelentkezve mint {{name}}",
  },
  streams: {
    title: "Közvetítések",
    empty: "Még nincs közvetítés. Indítsd el a „Közvetítés létrehozása” gombbal!",
    noChannelTitle: "Először hozz létre csatornát!",
    noChannelBody: "A közvetítést egy csatornáról indítod. Ez 30 másodpercet vesz igénybe a weben.",
    openWeb: "Létrehozás a weben",
    reload: "Újratöltés",
    pick: "Válassz közvetítést bal oldalt",
    pickLead: "A közvetítési kulcs, a csevegés és az élő adatok itt jelennek meg.",
  },
  monitor: {
    title: "Amit a nézők látnak",
    lead: "A médiaszerverről játszva, ugyanúgy, ahogy a nézők teszik. Ellenőrizd, hogy a kép és a hang megérkezik-e, és mekkora a késés.",
    connecting: "Várakozás a képre…",
    transport: "Lejátszás",
    webrtc: "Alacsony késés (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "A nézők alacsony késéssel néznek",
    viewersHls: "A nézők HLS-en keresztül néznek",
  },
  archive: {
    title: "Archívum",
    readyLead: "Nézd meg a weben, a csevegéssel mellette visszajátszva.",
    watch: "Archívum megtekintése",
    none: 'Ennek a közvetítésnek nincs archívuma (az „Archívum megőrzése” ki volt kapcsolva, vagy nem rögzítettek semmit).',
  },
  create: {
    title: "Közvetítés létrehozása",
    titleLabel: "Cím",
    schedule: "Ütemezés későbbre",
    when: "Kezdés",
    submit: "Közvetítés létrehozása",
    submitScheduled: "Közvetítés ütemezése",
  },
  edit: {
    audienceOnWeb: "Ezt a közönséget (kör, közeli barátok) a weben módosíthatod.",
  },
  publish: {
    methodLead: "Közvetíts közvetlenül erről az alkalmazásról, vagy használj OBS-t vagy más kódolót.",
    app: "Ebből az alkalmazásból",
    denied: "A kamera és a mikrofon hozzáférése ki van kapcsolva. Ellenőrizd a számítógéped adatvédelmi beállításait",
    unsupported: "Ez a rendszer nem tud közvetíteni az alkalmazásból. Használj OBS-t vagy más kódolót",
    keepOpen:
      "Tartsd ezt az ablakot nyitva. Másik közvetítésre váltás vagy az alkalmazás bezárása leállítja a küldést.",
  },
  stream: {
    goLive: "Közvetítés indítása",
    end: "Közvetítés leállítása",
    endConfirm: "Leállítod a közvetítést? A nézők értesítést kapnak, és a közvetítés nem folytatható.",
    cancel: "Közvetítés törlése",
    cancelConfirm: "Törlöd ezt a közvetítést? Ez eltűnik az ütemezésből.",
    openPage: "Megtekintő oldal megnyitása a böngészőben",
  },
  stats: {
    label: "Most",
    viewers: "Nézők",
    peak: "Csúcs",
    likes: "Lajkok",
    gifts: "Ajándékok",
    giftCoins: "{{formatted}} érme",
    uptime: "Üzemidő",
  },
  chat: {
    slowMode: "Lassú mód",
    unpin: "Rögzítés feloldása",
    unpinned: "Rögzítés feloldva",
  },
  confirm: {
    yes: "Igen",
    no: "Most nem",
  },
} satisfies Strings<typeof ja>;
