import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Masaüstündən canlı yayım et!",
    lead: "Yayımını OBS yanında idarə et və söhbətə nəzarət et. Başlamaq üçün Tokuly akʷawntunla daxil ol.",
    start: "Brauzer ilə daxil ol",
    starting: "Hazırlanır…",
    codeTitle: "Bu kodu brauzerdə təsdiqlə",
    codeLead:
      "Brauzerin Tokuly təsdiq səhifəsini açır. Eyni kodu görürsənsə, “Təsdiqlə” bas.",
    codeLabel: "Təsdiq kodu",
    openAgain: "Brauzeri yenidən aç",
    copyLink: "Linki kopiya et",
    linkCopied: "Link kopiya edildi!",
    waiting: "Təsdiqin gözlənilir…",
    expiresIn: "{{minutes}} dəq ərzində bitir",
    cancel: "Ləğv et",
    denied: "Daxil olma rədd edildi. Özü başlamısansa yenidən sına.",
    expired: "Kodun vaxtı bitdi. Yenidən başla.",
    failed: "Daxil olmaq olmadı. Bağlantını yoxla və yenidən sına.",
    notRemembered:
      "Bu kompüterin açar zənciri mövcud deyil, ona görə növbəti dəfə yenidən daxil olmalısan.",
    safety: "Kodu heç kimlə paylaşma. Səni yalnız öz brauzerin daxil edir.",
  },
  server: {
    title: "Hansı server?",
    lead: "Hər kəs Tokuly serveri işlədə bilər. Öz serverinin ünvanını yaz (məsələn tokuly.example).",
    label: "Server ünvanı",
    submit: "Bu serverə qoşul",
    checking: "Server yoxlanır…",
    change: "Serveri dəyiş",
    back: "Geri",
    invalid:
      "Bu ünvana oxşamır. tokuly.example və ya https://tokuly.example kimi yaz.",
    insecure: "Yalnız https serverləri istifadə edilə bilər. Ünvanın https:// ilə başladığını yoxla.",
    unreachable:
      "Serverə çatmaq olmadı. Ünvanın Tokuly serveri olduğunu və onlayn olduğunu yoxla.",
    notTokuly: "Bu Tokuly serverinə oxşamır. Ünvanı yoxla.",
    notKept: "Server saxlanmadı. Tətbiqi yenidən başlat və sına.",
  },
  views: {
    label: "Görünüşlər",
  },
  overlays: {
    urlHidden: "(gizli — görmək üçün göstər bas)",
    previewLead:
      "Saxlanandan sonra bu, widgeti OBS-in göstərəcəyi kimi göstərir. Test xəbərdarlıqları da burada görünür.",
    previewElsewhere:
      "Bu widgetin URL-i seçdiyin serverdən başqa yerdədir, ona görə burada göstərilmir.",
  },
  account: {
    signOut: "Çıxış",
    signedInAs: "{{name}} kimi daxil olunub",
  },
  streams: {
    title: "Yayımlar",
    empty: "Hələ yayım yoxdur. “Yayım yarat” ilə başla!",
    noChannelTitle: "Əvvəl kanal yarat!",
    noChannelBody: "Kanaldan canlı yayıma çıxırsan. Webdə 30 saniyə çəkir.",
    openWeb: "Webdə yarat",
    reload: "Yenidən yüklə",
    pick: "Soldan yayım seç",
    pickLead: "Yayım açarı, söhbət və canlı rəqəmlər burada görünəcək.",
  },
  monitor: {
    title: "İzləyicilərin gördüyü",
    lead: "İzləyicilərin oynatdığı kimi media serverdən oynadılır. Şəkil və səsin gəldiyini, nə qədər gecikdiyini yoxla.",
    connecting: "Şəkil gözlənilir…",
    transport: "Oynatma",
    webrtc: "Aşağı gecikmə (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "İzləyicilər aşağı gecikmə ilə izləyir",
    viewersHls: "İzləyicilər HLS ilə izləyir",
  },
  archive: {
    title: "Arxiv",
    readyLead: "Webdə izlə, söhbət təkrarı yanında.",
    watch: "Arxivi izlə",
    none: 'Bu yayımın arxivi yoxdur ("Arxivi saxla" bağlı idi və ya heç nə yazılmadı).',
  },
  create: {
    title: "Yayım yarat",
    titleLabel: "Başlıq",
    schedule: "Sonra üçün planla",
    when: "Başlayır",
    submit: "Yayım yarat",
    submitScheduled: "Yayımı planla",
  },
  edit: {
    audienceOnWeb: "Bu auditoriya (dairə, yaxın dostlar) webdə dəyişdirilir.",
  },
  publish: {
    methodLead: "Birbaşa bu tətbiqdən canlı çıx, ya da OBS və ya başqa kodlayıcı istifadə et.",
    app: "Bu tətbiqdən",
    denied: "Kamera və mikrofon icazəsi bağlıdır. Kompüterin məxfilik ayarlarını yoxla",
    unsupported: "Bu sistem tətbiqdən yayım göndərə bilmir. OBS və ya başqa kodlayıcı istifadə et",
    keepOpen:
      "Bu pəncərəni açıq saxla. Başqa yayıma keçmək və ya tətbiqi bağlamaq göndərməni dayandırır.",
  },
  stream: {
    goLive: "Canlı çıx",
    end: "Yayımı bitir",
    endConfirm: "Yayım bitsin? İzləyicilərə bildirilir və davam etdirilə bilməz.",
    cancel: "Yayımı ləğv et",
    cancelConfirm: "Bu yayım ləğv edilsin? Cədvəldən çıxar.",
    openPage: "İzləmə səhifəsini brauzerdə aç",
  },
  stats: {
    label: "İndi",
    viewers: "İzləyir",
    peak: "Pik",
    likes: "Bəyənmələr",
    gifts: "Hədiyyələr",
    giftCoins: "{{formatted}} koin",
    uptime: "Yayım müddəti",
  },
  chat: {
    slowMode: "Yavaş rejim",
    unpin: "Sancmağı götür",
    unpinned: "Sancmaq götürüldü",
  },
  confirm: {
    yes: "Bəli",
    no: "İndi yox",
  },
} satisfies Strings<typeof ja>;
