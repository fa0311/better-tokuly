import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Sa desktop xu ǁaeb ǃnâ ǃgû!",
    lead: "Sa ǃgûǂuisa OBS ǀkhaib ai ǃgûǃnâ tsî ǂkhamma kō. ǂGâxas ǃaroma sa Tokuly ǁʼaeki ǀkha ǂgâ.",
    start: "Sa brauser ǀkha ǂgâ",
    starting: "ǂHomisen ra…",
    codeTitle: "Nē kodia sa brauser ǃnâ ǃkhoeǁgaub",
    codeLead:
      "Sa brauser-i ge Tokuly di ǃkhoeǁgaub ǁaeba ra ǁkhowa-am. ǀGui kodi ǂhaiǂhai, o “ǃKhoeǁgaub” ǁnâ.",
    codeLabel: "ǃKhoeǁgaub kodi",
    openAgain: "Brausera ǁkhawa ǁkhowa-am",
    copyLink: "ǂʼUisa kopie",
    linkCopied: "ǂʼUis ge kopiehe hâ!",
    waiting: "Sa ǃkhoeǁgauba ra ǃâu…",
    expiresIn: "{{minutes}} min ǃnâ ra ǁaeb ǃkharu",
    cancel: "ǁNāxū",
    denied: "ǂGâs ge ǁkhanhe hâ. Sats ǁʼae ǂgâxa, o ǁkhawa ǂgī.",
    expired: "Kodi ge ǁaeb ǃkharu hâ. ǁKhawa ǂgâxa re.",
    failed: "ǂGâ ǁoa i. Sa ǂʼaesenǂgāsa kōǃgâ tsî ǁkhawa ǂgī.",
    notRemembered:
      "Nē komputeri di ǂʼûib ǃkhōǁaeb ge ǃgao hâ tama, ǁnā-amaga ǃgaoǃgâs ai ǁkhawa ǂgâ nî du.",
    safety: "Sa ǂganǂgâsǂōsa ǀkhai ǂgāǁnâ tama hâ. ǁAeb hoaba ǂxam ǁkhā.",
  },
  shell: {
    greeting: "ǃGâi tsēs, {{name}}!",
    lead: "Sa ǃgûǂuigu tsî ǂkhamma nēpa xu ǁgauǃnâ.",
    openWeb: "Web studio ǁkhowa-am",
    signOut: "ǂXam",
  },
} as unknown as Strings<typeof ja>;
