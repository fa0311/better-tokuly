import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "ابثّ مباشر من الكمبيوتر!",
    lead: "شغّل بثّك جنب OBS وخلي عينك على الشات. سجّل دخول بحساب Tokuly باش تبدا.",
    start: "سجّل الدخول بالمتصفّح",
    starting: "قاعدين نجهّزو…",
    codeTitle: "وافق على هالكود في المتصفّح",
    codeLead:
      "المتصفّح يفتح صفحة الموافقة متاع Tokuly. كان يعرض نفس الكود، اضغط على “وافق”.",
    codeLabel: "كود التأكيد",
    openAgain: "افتح المتصفّح من جديد",
    copyLink: "انسخ الرابط",
    linkCopied: "ت نسخ الرابط!",
    waiting: "قاعدين نستنّاو الموافقة…",
    expiresIn: "ينتهي خلال {{minutes}} دقيقة",
    cancel: "إلغاء",
    denied: "ما قبلوش الدخول. كان أنت اللي بدأتو، عاود جرّب.",
    expired: "الكود انتهى. عاود ابدأ من جديد.",
    failed: "ما نجمش نسجّل الدخول. تفقّد الاتصال وعاود جرّب.",
    notRemembered:
      "خزنة المفاتيح متاع هالكمبيوتر ما هوماش متاحة، لهيك تضطر تسجّل الدخول من جديد المرة الجاية.",
    safety: "ما تشاركش الكود مع حد. المتصفّح متاعك أنت كان اللي يسجّلك.",
  },
  server: {
    title: "أي سيرفر؟",
    lead: "أي حد يقدر يشغّل سيرفر Tokuly. اكتب العنوان متاعك (مثال tokuly.example).",
    label: "عنوان السيرفر",
    submit: "اتّصل بهالسيرفر",
    checking: "قاعدين نتفقّدو السيرفر…",
    change: "بدّل السيرفر",
    back: "ارجع",
    invalid:
      "هاذي ما تشبهش عنوان. اكتبها هكاكا tokuly.example ولا https://tokuly.example.",
    insecure: "كان سيرفرات https اللي تقدر تستخدمها. تفقّد إنّ العنوان يبدأ بـ https://.",
    unreachable:
      "ما نجمش نوصل للسيرفر. تفقّد إنّ العنوان متاع سيرفر Tokuly وإنّك متّصل.",
    notTokuly: "هاذي ما يبانش إنّها سيرفر Tokuly. تفقّد العنوان.",
    notKept: "ما نجمش نحفظ السيرفر. أعد تشغيل التطبيق وعاود جرّب.",
  },
  views: {
    label: "طرق العرض",
  },
  overlays: {
    urlHidden: "(مخفي — اضغط اعرض باش تشوفو)",
    previewLead:
      "كي تتحفظ، هاذي تعرض الويدجت كيف ما يعرضها OBS بالضبط. تنبيهات التجربة تظهر هنا كمان.",
    previewElsewhere:
      "الـ URL متاع هالويدجت يوجّه لبلاصة أخرى غير السيرفر اللي اخترتو، لهيك ما ينعرضش هنا.",
  },
  account: {
    signOut: "اخرج",
    signedInAs: "مسجّل دخول باسم {{name}}",
  },
  streams: {
    title: "البثوث",
    empty: "ما فما شي بث لحد توّا. ابدأ واحد بـ “اصنع بثّ”!",
    noChannelTitle: "اصنع قناة أول!",
    noChannelBody: "البث المباشر يكون من قناة. ياخد 30 ثانية في الويب.",
    openWeb: "اصنع واحدة في الويب",
    reload: "عاود حمّل",
    pick: "اختار بثّ من الشمال",
    pickLead: "مفتاح البث والشات وأرقام البث المباشر يظهرو هنا.",
  },
  monitor: {
    title: "اللي المشاهدين يشوفوه",
    lead: "يُشغّل من سيرفر الوسائط كيف ما يشغّلو المشاهدين. تفقّد إنّ الصورة والصوت يوصلو، وكم تأخّرو.",
    connecting: "قاعدين نستنّاو الصورة…",
    transport: "التشغيل",
    webrtc: "تأخير منخفض (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "المشاهدين يشوفو بتأخير منخفض",
    viewersHls: "المشاهدين يشوفو عبر HLS",
  },
  archive: {
    title: "الأرشيف",
    readyLead: "شوفو في الويب، والشات يعاود يمرّ جنبو.",
    watch: "شوف الأرشيف",
    none: 'هالبث ما عندوش أرشيف ("احتفظ بالأرشيف" كان مطفّأ، ولا ما تسجّل شي).',
  },
  create: {
    title: "اصنع بثّ",
    titleLabel: "العنوان",
    schedule: "جدّول لوقت آخر",
    when: "يبدأ في",
    submit: "اصنع بثّ",
    submitScheduled: "جدّول البث",
  },
  edit: {
    audienceOnWeb: "هالجمهور (دائرة، صحاب مقربين) يتبدّل في الويب.",
  },
  publish: {
    methodLead: "ابث مباشر من هالتطبيق مباشرة، ولا استعمل OBS ولا برنامج ترميز آخر.",
    app: "من هالتطبيق",
    denied: "الوصول للكاميرا والميكروفون مطفّأ. تفقّد إعدادات الخصوصية متاع كمبيوترك",
    unsupported: "هالنظام ما يقدرش يبثّ من التطبيق. استعمل OBS ولا برنامج ترميز آخر",
    keepOpen:
      "خلي هالنافذة مفتوحة. كان تبدّل لبث آخر ولا تسكّر التطبيق، الإرسال يوقف.",
  },
  stream: {
    goLive: "ابدأ البث",
    end: "أنهي البث",
    endConfirm: "ننهي البث؟ المشاهدين يعلمو، وما يقدرش يكمّل من جديد.",
    cancel: "ألغي البث",
    cancelConfirm: "نلغي هالبث؟ يمشي من الجدول.",
    openPage: "افتح صفحة المشاهدة في المتصفّح",
  },
  stats: {
    label: "توّا",
    viewers: "يشوفو",
    peak: "الأعلى",
    likes: "الإعجابات",
    gifts: "الهدايا",
    giftCoins: "{{formatted}} عملة",
    uptime: "مدة البث",
  },
  chat: {
    slowMode: "الوضع البطيء",
    unpin: "فكّ التثبيت",
    unpinned: "ت فكّ التثبيت",
  },
  confirm: {
    yes: "إيه",
    no: "موش توّا",
  },
} satisfies Strings<typeof ja>;
