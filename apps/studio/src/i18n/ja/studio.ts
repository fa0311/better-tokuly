/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "デスクトップから配信しよう！",
    lead: "コメントを見ながら、OBS と並べて配信を回せるスタジオだよ。まずは Tokuly アカウントでログインしてね。",
    start: "ブラウザでログイン",
    starting: "準備中…",
    codeTitle: "ブラウザでこのコードを承認してね",
    codeLead:
      "ブラウザが開いて、Tokuly の承認ページが出るよ。同じコードが表示されていたら「承認する」を押してね。",
    codeLabel: "確認コード",
    openAgain: "ブラウザをもう一度ひらく",
    copyLink: "リンクをコピー",
    linkCopied: "リンクをコピーしたよ！",
    waiting: "承認を待っているよ…",
    expiresIn: "あと{{minutes}}分で期限切れ",
    cancel: "やめる",
    denied: "ログインが拒否されたよ。自分で始めたログインなら、もう一度ためしてね。",
    blocked: "このサーバーは、ここからのログインを受け付けていないよ。",
    expired: "コードの期限が切れたよ。もう一度はじめてね。",
    failed: "ログインできなかったよ。ネットワークを確認して、もう一度ためしてね。",
    notRemembered:
      "ログインをこのパソコンの鍵束（キーチェーン）にしまえなかったよ。次に起動したときは、もう一度ログインしてね。",
    safety: "コードは他の人に教えないでね。ログインに使うのはあなたのブラウザだけだよ。",
  },
  keychain: {
    macTitle: "macOS がパスワードを聞いているよ",
    macLead:
      "前回のログインを、この Mac のキーチェーンから取り出すためだよ。Tokuly Studio を更新したあとに聞かれるよ。Mac のログインパスワードを入れて「常に許可」を押すと、続きから使えるよ。パスワードが Tokuly に届くことはないよ。",
    title: "パソコンの鍵束が返事を待っているよ",
    lead: "前回のログインを取り出すためだよ。パソコンの画面で聞かれていることに答えると、続きから使えるよ。",
    macLeaving:
      "この Mac のキーチェーンに残っている、もう使わないログインを終わらせるためだよ。Mac のログインパスワードを入れて「許可」を押すと、そのログインを終わらせて消すよ。パスワードが Tokuly に届くことはないよ。",
    leaving:
      "パソコンの鍵束に残っている、もう使わないログインを終わらせるためだよ。パソコンの画面で聞かれていることに答えると、終わらせて消すよ。",
    orSignIn: "答えずに、下のボタンからもう一度ログインしても大丈夫！",
    answered:
      "鍵束（キーチェーン）の確認はおわったよ。画面がこのままなら、下のボタンからログインしてね。",
    macKeeping:
      "macOS がパスワードを聞いているよ。ログインを、この Mac のキーチェーンにしまうためだよ。「常に許可」を押すと、次の更新まで聞かれないよ。",
    keeping: "ログインをしまうために、パソコンの鍵束が返事を待っているよ。",
  },
  server: {
    title: "どのサーバーにつなぐ？",
    lead: "Tokuly はだれでもサーバーを立てられるよ。使っているサーバーのアドレスを入れてね（例: tokuly.example）。",
    label: "サーバーのアドレス",
    submit: "このサーバーにつなぐ",
    checking: "サーバーを確認中…",
    change: "サーバーを変える",
    back: "もどる",
    invalid:
      "アドレスの形がちがうみたい。tokuly.example や https://tokuly.example のように入れてね。",
    insecure: "https のサーバーにだけつなげるよ。アドレスが https:// ではじまるか確認してね。",
    unreachable:
      "サーバーにつながらなかったよ。アドレスが Tokuly のサーバーのものか、ネットワークがつながっているか確認してね。",
    notTokuly: "ここは Tokuly のサーバーではないみたい。アドレスを確認してね。",
    notKept: "サーバーを保存できなかったよ。アプリを再起動して、もう一度ためしてね。",
  },
  views: {
    label: "表示の切り替え",
  },
  overlays: {
    urlHidden: "（伏せているよ。表示を押すと見えるよ）",
    previewLead:
      "保存すると、OBS に映るのと同じ表示がここに出るよ。テストアラートもここで確かめられるよ。",
    previewElsewhere:
      "このウィジェットの URL は、選んだサーバーとは別の場所を指しているよ。安全のため、ここには映さないよ！",
  },
  notices: {
    title: "お知らせ",
    switch: "他のウィンドウを見ているあいだも知らせる",
    switchHint: "ギフト、レイド、新しいチャンネル登録とフォロワーを、パソコンの通知で知らせるよ。",
    refused: "このパソコンが Tokuly Studio の通知を許可していないよ。システムの設定で許可してね。",
    gift: "ギフトが届いたよ！",
    raid: "レイドがきたよ！",
  },
  account: {
    signOut: "ログアウト",
    signedInAs: "{{name}} でログイン中",
  },
  streams: {
    title: "配信",
    empty: "まだ配信はないよ。「配信を作る」からはじめよう！",
    noChannelTitle: "まずはチャンネルを作ろう！",
    noChannelBody: "ライブ配信はチャンネルから行うよ。Web 版で30秒で作れるよ。",
    openWeb: "Web で作る",
    pick: "左の一覧から配信をえらんでね",
    pickLead: "配信をえらぶと、配信キー・チャット・いまの様子がここに出るよ。",
  },
  monitor: {
    title: "視聴者に届いている映像",
    lead: "メディアサーバーから視聴者と同じ方法で再生しているよ。映像と音が届いているか、どれくらい遅れているかを確かめよう。",
    connecting: "映像を待っているよ…",
    transport: "再生方法",
    webrtc: "低遅延(WebRTC)",
    hls: "HLS",
    viewersWebrtc: "視聴者は低遅延で見ているよ",
    viewersHls: "視聴者は HLS で見ているよ",
    viewersHlsForSound: "音が Opus じゃないから、視聴者は HLS で見ているよ",
  },
  archive: {
    title: "アーカイブ",
    readyLead: "Web 版で、チャットのリプレイと一緒に見られるよ。",
    watch: "アーカイブを見る",
    none: "この配信のアーカイブはないよ(「アーカイブを残す」がオフ、または録画がないよ)。",
  },
  create: {
    title: "配信を作る",
    titleLabel: "タイトル",
    schedule: "日時を決めて予約する",
    when: "開始日時",
    submit: "配信を作る",
    submitScheduled: "配信を予約する",
  },
  publish: {
    methodLead: "このアプリからそのまま配信するか、OBSなどの配信ソフトを使うかえらべるよ。",
    app: "このアプリで配信",
    denied: "カメラとマイクの使用が許可されていないよ。パソコンの設定（プライバシー）を確認してね",
    unsupported: "この環境ではアプリから配信できないよ。OBSなどの配信ソフトを使ってね",
    keepOpen:
      "このウィンドウを開いたままにしてね。ほかの配信に切り替えたり閉じたりすると、送信は止まるよ。",
  },
  stream: {
    goLive: "配信スタート",
    end: "配信を終了",
    endConfirm: "配信を終了する？視聴者に終了が伝わり、同じ配信は再開できないよ。",
    cancel: "配信をとりやめる",
    cancelConfirm: "この配信をとりやめる？配信予定から消えるよ。",
    openPage: "視聴ページをブラウザでひらく",
    copyLink: "配信のリンクをコピー",
  },
  link: {
    copy: "リンクをコピー",
    copied: "リンクをコピーしたよ！",
    copyFailed: "コピーできなかったよ。もう一度ためしてね",
  },
  clips: {
    notOpen: "公開か限定公開の配信だけ切り抜けるよ。",
    openPage: "ブラウザでひらく",
  },
  stats: {
    label: "いまの様子",
    viewers: "視聴中",
    peak: "最大同接",
    likes: "いいね",
    gifts: "ギフト",
    giftCoins: "{{formatted}} コイン",
    uptime: "配信時間",
  },
  chat: {
    unpin: "固定をはずす",
    unpinned: "固定をはずしたよ",
    openWindow: "チャットを別のウィンドウで開く",
    closeWindow: "チャットのウィンドウを閉じる",
    windowRefused: "ウィンドウを開けなかったよ。もう一度ためしてね。",
  },
  confirm: {
    yes: "はい",
    no: "やめておく",
  },
} as const;
