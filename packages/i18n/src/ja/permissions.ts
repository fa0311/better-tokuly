/** Asking for the device's permissions, in both apps: our explanation, a refusal, how to allow it later. */
export default {
  allow: "許可する",
  later: "あとで",
  openSettings: "設定をひらく",
  retry: "もう一度たしかめる",
  without: "許可しなくても: {{fallback}}",
  kinds: {
    location: {
      name: "位置情報",
      title: "位置情報をつかってもいい？",
      body: "いまいる場所を使うよ。ともだちに見せるかどうかは、べつに決められるから安心してね！",
      fallback: "場所は地図や検索からえらべるよ。",
    },
    backgroundLocation: {
      name: "位置情報（常に）",
      title: "アプリを閉じても位置をシェアする？",
      body: "アプリを閉じているあいだも、ともだちの地図にいまの場所が出るよ。いつでもゴーストモードで止められるよ！",
      fallback: "アプリをひらいているあいだだけシェアするよ。",
    },
    camera: {
      name: "カメラ",
      title: "カメラをつかってもいい？",
      body: "写真や動画をその場で撮るのに使うよ。撮ったものは送るまでどこにも出ないよ！",
      fallback: "ライブラリから選べるよ。",
    },
    microphone: {
      name: "マイク",
      title: "マイクをつかってもいい？",
      body: "声を届けたり、音つきの動画を撮ったりするのに使うよ。話しているときだけ使うよ！",
      fallback: "聞くだけ・文字だけで参加できるよ。",
    },
    notifications: {
      name: "通知",
      title: "通知をオンにする？",
      body: "メッセージやともだちの申請が来たらすぐ知らせるよ。何を通知するかは設定でえらべるよ！",
      fallback: "アプリをひらいたときにお知らせで見られるよ。",
    },
    contacts: {
      name: "連絡先",
      title: "連絡先を使ってもいい？",
      body: "連絡先のメールアドレスから、Tokulyにいるともだちをさがすよ。アドレスは読めない形にして送り、サーバーには残らないよ。",
      fallback: "ハンドルや招待リンクでともだちになれるよ。",
    },
    photos: {
      name: "写真",
      title: "写真をえらべるようにする？",
      body: "えらんだ写真や動画だけを送るのに使うよ。かってに読みこんだりしないよ！",
      fallback: "カメラで撮って送れるよ。",
    },
    savePhotos: {
      name: "写真への保存",
      title: "デバイスに保存してもいい？",
      body: "えらんだ写真や動画を、デバイスのアルバムに入れるのに使うよ。ほかの写真は見ないよ！",
      fallback: "「ほかのアプリに送る」からも残せるよ。",
    },
    motion: {
      name: "モーションセンサー",
      title: "スマホのゆれを使ってもいい？",
      body: "スマホどうしをコツンとしてともだちになる「バンプ」に使うよ。",
      fallback: "QRコードでもともだちになれるよ。",
    },
    bluetooth: {
      name: "Bluetooth",
      title: "Bluetoothをつかってもいい？",
      body: "イヤホンやヘッドセットで通話するのに使うよ。",
      fallback: "スマホのスピーカーとマイクで話せるよ。",
    },
  },
  denied: {
    title: "{{name}}がオフになってるよ",
    app: "設定アプリでこのアプリの{{name}}をオンにすると使えるよ。",
    unsupported: "このデバイスやブラウザでは{{name}}を使えないみたい。",
  },
  /** How to allow it again in each browser (the web). */
  browser: {
    chrome:
      "アドレスバーの左のアイコン（🔒など）をタップして「権限」または「サイトの設定」をひらき、{{name}}を「許可」にしてね。",
    edge: "アドレスバーの左の🔒をタップして「このサイトのアクセス許可」をひらき、{{name}}を「許可」にしてね。",
    samsung:
      "メニュー（≡）の「設定」→「サイトとダウンロード」→「サイトの権限」から、このサイトの{{name}}を許可してね。",
    firefox: "アドレスバーの左の🔒をタップして、{{name}}のブロックを外してね。",
    safariIos:
      "アドレスバーの「ぁあ」→「Webサイトの設定」で{{name}}を「許可」にしてね。出てこないときは、設定アプリ →「Safari」からも変えられるよ。",
    otherIos:
      "設定アプリでこのブラウザをひらき、{{name}}をオンにしてね。そのあとページを読みこみなおしてね。",
    safariMac:
      "メニューの「Safari」→「設定」→「Webサイト」→「{{name}}」で、このサイトを「許可」にしてね。",
    installed: "デバイスの設定 →「アプリ」からTokulyをえらび、「権限」で{{name}}を許可してね。",
    other: "ブラウザのサイトの設定で、このサイトの{{name}}を許可してね。",
  },
};
