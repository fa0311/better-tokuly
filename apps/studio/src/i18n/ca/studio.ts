import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** Les pantalles pròpies de l'estudi d'escriptori. El que comparteix amb l'estudi web és a `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Fes directes des de l'ordinador!",
    lead: "Fes la teva emissió al costat de l'OBS i vigila el xat. Inicia sessió amb el teu compte de Tokuly per començar.",
    start: "Inicia sessió amb el navegador",
    starting: "Preparant-ho…",
    codeTitle: "Approva aquest codi al navegador",
    codeLead:
      "El teu navegador obre la pàgina d'aprovació de Tokuly. Si mostra el mateix codi, prem “Approva”.",
    codeLabel: "Codi de confirmació",
    openAgain: "Torna a obrir el navegador",
    copyLink: "Copia l'enllaç",
    linkCopied: "Enllaç copiat!",
    waiting: "Esperant la teva aprovació…",
    expiresIn: "Caduca en {{minutes}} min",
    cancel: "Cancel·la",
    denied: "S'ha denegat l'inici de sessió. Si l'has iniciat tu, torna-ho a provar.",
    expired: "El codi ha caducat. Torna a començar.",
    failed: "No s'ha pogut iniciar la sessió. Comprova la connexió i torna-ho a provar.",
    notRemembered:
      "El portaclaus d'aquest ordinador no està disponible, així que hauràs de tornar a iniciar sessió la propera vegada.",
    safety: "No comparteixis mai el codi. Només el teu navegador pot iniciar la sessió.",
  },
  server: {
    title: "Quin servidor?",
    lead: "Qualsevol pot muntar un servidor de Tokuly. Introdueix l'adreça del teu (per exemple, tokuly.example).",
    label: "Adreça del servidor",
    submit: "Connecta amb aquest servidor",
    checking: "S'està comprovant el servidor…",
    change: "Canvia de servidor",
    back: "Enrere",
    invalid:
      "Això no sembla una adreça. Introdueix-la com tokuly.example o https://tokuly.example.",
    insecure: "Només es poden fer servir servidors https. Comprova que l'adreça comenci amb https://.",
    unreachable:
      "No s'ha pogut connectar amb el servidor. Comprova que l'adreça sigui d'un servidor de Tokuly i que estiguis en línia.",
    notTokuly: "Això no sembla un servidor de Tokuly. Comprova l'adreça.",
    notKept: "No s'ha pogut desar el servidor. Torna a iniciar l'aplicació i prova-ho de nou.",
  },
  views: {
    label: "Vistes",
  },
  overlays: {
    urlHidden: "(amagat — prem mostra per veure-ho)",
    previewLead:
      "Un cop desat, aquí veuràs el widget exactament com el veurà l'OBS. Les alertes de prova també apareixen aquí.",
    previewElsewhere:
      "L'URL d'aquest widget apunta a un lloc diferent del servidor que has triat, així que no es mostra aquí.",
  },
  account: {
    signOut: "Tanca la sessió",
    signedInAs: "Sessió iniciada com a {{name}}",
  },
  streams: {
    title: "Emissions",
    empty: "Encara no hi ha emissions. Comença'n una amb “Crea una emissió”!",
    noChannelTitle: "Crea primer un canal!",
    noChannelBody: "Fes directes des d'un canal. Es crea en 30 segons al web.",
    openWeb: "Crea'n un al web",
    reload: "Torna a carregar",
    pick: "Tria una emissió a l'esquerra",
    pickLead: "Aquí apareixen la clau d'emissió, el xat i les dades del directe.",
  },
  monitor: {
    title: "Què reben els espectadors",
    lead: "S'està reproduint des del servidor de mitjans de la mateixa manera que ho fan els espectadors. Comprova que arribin la imatge i el so, i amb quin retard.",
    connecting: "Esperant la imatge…",
    transport: "Reproducció",
    webrtc: "Baixa latència (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Els espectadors ho veuen amb baixa latència",
    viewersHls: "Els espectadors ho veuen amb HLS",
  },
  archive: {
    title: "Arxiu",
    readyLead: "Mira-ho al web, amb el xat reproduït al costat.",
    watch: "Mira l'arxiu",
    none: 'Aquesta emissió no té arxiu ("Desa un arxiu" estava desactivat o no s\'ha gravat res).',
  },
  create: {
    title: "Crea una emissió",
    titleLabel: "Títol",
    schedule: "Programa per més tard",
    when: "Comença a les",
    submit: "Crea una emissió",
    submitScheduled: "Programa l'emissió",
  },
  edit: {
    audienceOnWeb: "Aquest públic (un cercle, amics íntims) es canvia al web.",
  },
  publish: {
    methodLead: "Fes directe directament des d'aquesta aplicació, o fes servir l'OBS o un altre codificador.",
    app: "Des d'aquesta aplicació",
    denied: "L'accés a la càmera i al micròfon està desactivat. Comprova la configuració de privadesa de l'ordinador",
    unsupported: "Aquest sistema no pot emetre des de l'aplicació. Fes servir l'OBS o un altre codificador",
    keepOpen:
      "Mantén aquesta finestra oberta. Si canvies a una altra emissió o tanques l'aplicació, s'atura l'enviament.",
  },
  stream: {
    goLive: "Fes directe",
    end: "Acaba l'emissió",
    endConfirm: "Acabar l'emissió? Els espectadors ho veuran i no es podrà reprendre.",
    cancel: "Cancel·la l'emissió",
    cancelConfirm: "Cancel·lar aquesta emissió? Sortirà de la programació.",
    openPage: "Obre la pàgina de visualització al navegador",
  },
  stats: {
    label: "Ara mateix",
    viewers: "Veient-ho",
    peak: "Màxim",
    likes: "M'agrada",
    gifts: "Regals",
    giftCoins: "{{formatted}} monedes",
    uptime: "Durada",
  },
  chat: {
    slowMode: "Mode lent",
    unpin: "Desfixa",
    unpinned: "S'ha desfixat",
  },
  confirm: {
    yes: "Sí",
    no: "Ara no",
  },
} satisfies Strings<typeof ja>;
