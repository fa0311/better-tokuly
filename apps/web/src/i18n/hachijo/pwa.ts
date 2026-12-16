export default {
  title: "アプリとして使う",
  // The row in the settings list that leads here.
  settingsRow: { title: "アプリとして使う", hint: "ホーム画面、オフライン、容量" },

  banner: {
    label: "ホーム画面に追加",
    title: "ホーム画面に追加しようべ！",
    body: "タップですぐ開けて、通知も届くわ",
    inAppBody: "Safari で開くと追加できるべ",
    install: "追加",
    howTo: "やり方",
    dismiss: "あとで",
  },

  install: {
    installedTitle: "アプリとして使っとるわ！",
    installedBody: "ホーム画面のアイコンからいつでも開けるべ。",
    justInstalledTitle: "ホーム画面に追加したべ！",
    justInstalledBody: "これからはホーム画面のアイコンから Tokuly を開いてくんろ。",
    title: "Tokuly をホーム画面に追加しようべ！",
    perks: {
      fast: "アイコンをタップですぐ開く",
      push: "友達の動きが通知で届く",
      calm: "回線が弱くても落ち着いて動く",
    },
    install: "インストール",
    howTo: "追加のやり方を見る",
    hints: {
      menu: "ブラウザのメニューから「アプリをインストール」か「ホーム画面に追加」を選んでくんろ。",
      macDock: "Safari のメニューバーで ファイル →「Dockに追加」を選んでくんろ。",
      none: "このブラウザではアプリを入れられんわ。iPhoneならSafari、AndroidやパソコンならChromeを試してみんべ。",
    },
    installedToast: "ホーム画面に追加したべ！🎉",
  },

  guide: {
    title: "Tokuly をホーム画面に追加する",
    lead: "3ステップで Tokuly がアプリみたいに使えるべ！",
    inApp: {
      title: "まず Safari で開いてくんろ",
      body: "このアプリの中からは追加できんわ。メニューから「Safariで開く」を選ぶか、リンクをコピーして Safari に貼ってくんろ。",
      copy: "リンクをコピー",
      copied: "コピーしたべ！Safari に貼ってくんろ",
      copyFailed: "コピーできんかったわ…アドレスを長押ししてコピーしてくんろ",
    },
    steps: {
      share: {
        title: "共有ボタンをタップ",
        safari: "Safari のバーにあるべ。見えん時は「…」の中を見てみんろ。",
        browser: "アドレスバーの横にあるべ。",
      },
      add: { title: "「ホーム画面に追加」を選ぶ", body: "下のほうまでスクロールするとあるわ。" },
      confirm: { title: "右上の「追加」をタップ", body: "これで Tokuly がホーム画面に出るべ！" },
    },
    // Labels inside the little pictures of the steps, as iOS shows them.
    art: {
      copy: "コピー",
      addToHome: "ホーム画面に追加",
      bookmark: "ブックマークを追加",
      cancel: "キャンセル",
      add: "追加",
    },
    done: "わかったべ！",
  },

  status: {
    title: "いまの状態",
    install: {
      label: "インストール",
      yes: "してる",
      no: "まだ",
      yesHint: "インストールしたアプリで見とるわ。",
      noHint: "ブラウザで Tokuly を見とるわ。",
    },
    push: {
      label: "プッシュ通知",
      on: "オン",
      off: "オフ",
      blocked: "ブロック中",
      unsupported: "非対応",
      onHint: "Tokuly 閉じとってもこの端末に通知が届くべ。",
      offHint: "オンにすると友達からの知らせがすぐ届くわ。",
      blockedHint: "ブラウザの設定でこのサイトの通知がブロックされとるわ。",
      unsupportedHint: "このブラウザはプッシュ通知に対応しとらんべ。",
      needsInstallHint:
        "iPhone や iPad では、Tokuly をホーム画面に追加すると通知が使えるようになるんだわ。",
      open: "通知設定を開く",
    },
    offline: {
      label: "オフライン対応",
      ready: "準備できとる",
      preparing: "準備中",
      unsupported: "非対応",
      readyHint:
        "つながらん時は待機画面が出て、戻ったら自動で戻るべ。",
      preparingHint: "もうちょっとで準備できるわ。",
      unsupportedHint: "つながらん時は、このブラウザのエラー画面が出るべ。",
    },
    version: {
      label: "バージョン",
      latest: "最新だべ",
      update: "更新あるわ",
      latestHint: "いま最新の Tokuly 使っとるわ。",
      updateHint: "新しいバージョンがあるべ。更新するとこの画面が読み込み直されるわ。",
      check: "確認する",
      apply: "更新する",
      upToDate: "最新バージョンだべ！",
    },
  },

  storage: {
    title: "容量",
    lead: "この端末に Tokuly がどんだけ残しとるかだわ。",
    used: "使用中",
    of: "{{quota}} まで使える中",
    meter: "使用中の容量",
    unknown: "このブラウザは使用量を教えてくれんわ。",
    files: "早く開くために保存しとるファイル：{{count}} 件",
    clear: "オフラインデータを消す",
    clearTitle: "オフラインデータ消すべか？",
    clearBody:
      "早く開くために保存しとるファイルを消して容量を空けるんだわ。アカウントやメッセージは残るべ。次の起動だけちょっと時間かかるかもしれんわ。",
    clearConfirm: "消す",
    cleared: "オフラインデータ消したべ！",
    clearFailed: "うまくいかんかったわ…もう一回やってみんろ",
  },

  update: {
    toast: "新しいバージョンがあるべ！",
    reload: "更新する",
    later: "あとで",
  },

  offline: {
    label: "オフラインだわ",
  },
} as const;
