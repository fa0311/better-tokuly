import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Farðu í beinni úr tölvunni þinni!",
    lead: "Keyrðu útsendinguna þína við hliðina á OBS og hafðu auga með spjallinu. Skráðu þig inn með Tokuly-reikningnum þínum til að byrja.",
    start: "Skrá inn með vafranum þínum",
    starting: "Undirbý…",
    codeTitle: "Samþykktu þennan kóða í vafranum þínum",
    codeLead:
      "Vafrinn þinn opnar samþykktarsíðu Tokuly. Ef hann sýnir sama kóða skaltu ýta á „Samþykkja“.",
    codeLabel: "Staðfestingarkóði",
    openAgain: "Opna vafrann aftur",
    copyLink: "Afrita tengil",
    linkCopied: "Tengill afritaður!",
    waiting: "Bíð eftir samþykki þínu…",
    expiresIn: "Rennur út eftir {{minutes}} mín",
    cancel: "Hætta við",
    denied: "Innskráningunni var hafnað. Ef þú byrjaðir hana sjálf(ur) skaltu reyna aftur.",
    expired: "Kóðinn rann út. Vinsamlegast byrjaðu aftur.",
    failed: "Gat ekki skráð inn. Athugaðu tenginguna þína og reyndu aftur.",
    notRemembered:
      "Lyklakippa þessarar tölvu er ekki tiltæk, svo þú þarft að skrá þig inn aftur næst.",
    safety: "Deildu aldrei kóðanum. Aðeins þinn eigin vafri skráir þig inn.",
  },
  server: {
    title: "Hvaða netþjónn?",
    lead: "Hver sem er getur keyrt Tokuly-netþjón. Sláðu inn vistfang þíns (til dæmis tokuly.example).",
    label: "Vistfang netþjóns",
    submit: "Tengjast þessum netþjóni",
    checking: "Athuga netþjóninn…",
    change: "Skipta um netþjón",
    back: "Til baka",
    invalid:
      "Þetta lítur ekki út eins og vistfang. Sláðu það inn eins og tokuly.example eða https://tokuly.example.",
    insecure: "Aðeins er hægt að nota https-netþjóna. Athugaðu að vistfangið byrji á https://.",
    unreachable:
      "Náðist ekki í netþjóninn. Athugaðu að vistfangið sé Tokuly-netþjónn og að þú sért á netinu.",
    notTokuly: "Þetta virðist ekki vera Tokuly-netþjónn. Athugaðu vistfangið.",
    notKept: "Gat ekki vistað netþjóninn. Endurræstu appið og reyndu aftur.",
  },
  views: {
    label: "Sýn",
  },
  overlays: {
    urlHidden: "(falið — ýttu á sýna til að sjá það)",
    previewLead:
      "Þegar vistað er sýnir þetta græjuna nákvæmlega eins og OBS mun gera. Prufuviðvaranir birtast líka hér.",
    previewElsewhere:
      "Slóð þessarar græju bendir á annan stað en netþjóninn sem þú valdir, svo hún er ekki sýnd hér.",
  },
  account: {
    signOut: "Skrá út",
    signedInAs: "Skráð(ur) inn sem {{name}}",
  },
  streams: {
    title: "Útsendingar",
    empty: "Engar útsendingar ennþá. Byrjaðu eina með „Búa til útsendingu“!",
    noChannelTitle: "Búðu fyrst til rás!",
    noChannelBody: "Þú ferð í beinni frá rás. Það tekur 30 sekúndur á vefnum.",
    openWeb: "Búa til eina á vefnum",
    reload: "Hlaða aftur",
    pick: "Veldu útsendingu til vinstri",
    pickLead: "Streymislykill hennar, spjall og tölur í beinni birtast hér.",
  },
  monitor: {
    title: "Það sem áhorfendur fá",
    lead: "Spilað af miðlaþjóninum eins og áhorfendur spila það. Athugaðu að mynd og hljóð berist og hversu langt á eftir því er.",
    connecting: "Bíð eftir myndinni…",
    transport: "Spilun",
    webrtc: "Lítil töf (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Áhorfendur horfa með lítilli töf",
    viewersHls: "Áhorfendur horfa yfir HLS",
  },
  archive: {
    title: "Safn",
    readyLead: "Horfðu á það á vefnum, með spjallendurspilun við hliðina.",
    watch: "Horfa á safnið",
    none: 'Þessi útsending er ekki með safn („Geyma safn“ var slökkt, eða ekkert var tekið upp).',
  },
  create: {
    title: "Búa til útsendingu",
    titleLabel: "Titill",
    schedule: "Áætla fyrir síðar",
    when: "Byrjar",
    submit: "Búa til útsendingu",
    submitScheduled: "Áætla útsendingu",
  },
  edit: {
    audienceOnWeb: "Þessum áhorfendahópi (hringur, nánir vinir) er breytt á vefnum.",
  },
  publish: {
    methodLead: "Farðu í beinni beint úr þessu appi, eða notaðu OBS eða annan kóðara.",
    app: "Úr þessu appi",
    denied: "Aðgangur að myndavél og hljóðnema er slökkt. Athugaðu persónuverndarstillingar tölvunnar þinnar",
    unsupported: "Þetta kerfi getur ekki sent út úr appinu. Notaðu OBS eða annan kóðara",
    keepOpen:
      "Haltu þessum glugga opnum. Að skipta í aðra útsendingu eða loka appinu stöðvar sendingu.",
  },
  stream: {
    goLive: "Fara í beinni",
    end: "Ljúka útsendingu",
    endConfirm: "Ljúka útsendingunni? Áhorfendum er sagt frá því og ekki er hægt að halda áfram.",
    cancel: "Hætta við útsendingu",
    cancelConfirm: "Hætta við þessa útsendingu? Hún fer af áætluninni.",
    openPage: "Opna áhorfssíðuna í vafranum þínum",
  },
  stats: {
    label: "Núna",
    viewers: "Horfa",
    peak: "Hámark",
    likes: "Líkar við",
    gifts: "Gjafir",
    giftCoins: "{{formatted}} mynt",
    uptime: "Í loftinu í",
  },
  chat: {
    slowMode: "Hægur hamur",
    unpin: "Losa",
    unpinned: "Losað",
  },
  confirm: {
    yes: "Já",
    no: "Ekki núna",
  },
} satisfies Strings<typeof ja>;