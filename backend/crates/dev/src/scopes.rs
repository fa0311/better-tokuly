//! The scope catalogue: every scope a token can hold, in words a person
//! reads before agreeing to it.
//!
//! What a scope *does* is decided in core, RPC by RPC
//! (`tokuly_core::api_access`). This file names the scopes tokens may be
//! given and says, per scope, what that means for the person. A scope is
//! offered only if some classified RPC needs it (a test holds the two
//! together). The wording is part of the security of the consent screen:
//! it has to say what is shared and what stays out of reach, not what the
//! API is called.
use tokuly_core::{
    api_tokens::{READ, Scopes, WRITE, included},
    prelude::*,
};
use tokuly_proto::{common::LocalizedText, dev::ScopeInfo};

/// One power over one domain, `<domain>:<power>`. Reading and writing are two
/// of the powers; one with a name of its own is for what the words of
/// `<domain>:write` leave out, and is asked for by itself.
struct Scope {
    domain: &'static str,
    power: &'static str,
    /// Location, private conversations, money, the account itself.
    sensitive: bool,
    bots: Bots,
    /// (ja, en). A promise: these are never widened to say more than what
    /// people agreed to (`docs/domains/dev.md`).
    words: (&'static str, &'static str),
}

/// Whether a bot's token may hold a scope. A bot answers to its owner: a block
/// between the owner and someone else stands between the bot and them wherever
/// blocks are checked (the social domain resolves a bot to its owner).
#[derive(Clone, Copy, PartialEq, Eq)]
enum Bots {
    Yes,
    /// Only the bots of the demo simulator, whose owners are accounts the
    /// operator of the server named (`DevConfig::demo_operators`), made to own
    /// bots and nothing else. For writing location, school timetables and
    /// rooms, and federation, which publish a person rather than a program.
    Demo,
    /// None: the wallet, and bringing in location history. A bot is an account
    /// anyone can make more of, so it neither collects coins nor spends them
    /// (the wallet's ledger refuses a bot's account too, `NOT_FOR_BOTS`,
    /// whatever pays it); and it was nowhere before Tokuly.
    No,
}

/// Every scope a token can hold, the most sensitive domains first and a
/// domain's scopes together, reading before writing. `admin` is
/// absent on purpose: no token can moderate.
const SCOPES: &[Scope] = &[
    Scope {
        domain: "geo",
        power: READ,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたの現在地と、ともだちがあなたに共有している現在地をリアルタイムで見る。位置履歴・よく行く場所・移動ルート・あなた宛てのドロップも含まれるよ",
            "See your live location and the live locations your friends share with you, in real time, plus your location history, places, routes and the drops left for you",
        ),
    },
    Scope {
        domain: "geo",
        power: WRITE,
        sensitive: true,
        bots: Bots::Demo,
        words: (
            "あなたの現在地を更新・共有する、ゴーストモードや場所・見守りアラートを変更する、位置履歴を削除する、その場にあるドロップをひらく（位置情報の閲覧を含む）。コインが入っているドロップをひらくにはコインの許可も必要だよ。SOSの発信・解除と、ドロップを置くことはできないよ",
            "Update and share your location, change ghost mode, places and place alerts, delete location history, open drops where you are (includes seeing all location data; opening one that still has coins in it also needs the coin permission). Never sends or ends an SOS, never leaves a drop",
        ),
    },
    // A power of its own: `geo:write` says nothing of history from elsewhere.
    Scope {
        domain: "geo",
        power: "import",
        sensitive: true,
        bots: Bots::No,
        words: (
            "ほかのサービスの位置履歴をあなたのあしあとにとりこむ、このアプリがとりこんだものの進みぐあいと結果（あなたにとって新しい場所の数も含むよ）を見る、中止する・取り消す。とりこんだものをともだちに見せることや、あなたやほかのアプリがとりこんだものを見る・取り消すことはできないよ",
            "Bring location history from other services into your footprints, follow what this app brought in (how much of it was new to you included), stop it and take it back. Never shows friends what it brings in, never sees or takes back what you or another app brought in",
        ),
    },
    // Without what an AI is asked in the person's name: Tokuly Bot's summary of a group is theirs alone.
    Scope {
        domain: "chat",
        power: READ,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "DMとグループのメッセージ・メンバー・通話履歴を読む。Tokuly Bot にまとめてもらうことはできないよ",
            "Read your direct and group messages, their members and your call history. Can't have Tokuly Bot sum them up",
        ),
    },
    Scope {
        domain: "chat",
        power: WRITE,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたとしてメッセージを送信・編集・削除する、グループを作成・管理する、グループ（たまり場も）を閉じる、招待に答える、通話を開始する",
            "Send, edit and delete messages as you, create, manage and close groups (hangouts too), answer invitations to them, start calls",
        ),
    },
    Scope {
        domain: "identity",
        power: READ,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "プロフィール（プロフ帳を含む）・メールアドレス・設定を見る、ユーザーを検索する。ともだちとの距離を含むプロフィール詳細には位置情報の許可も必要だよ",
            "See your profile (profile book included), email address and settings; look up and search users. Full profiles, which show how far away a friend is, also take the location permission",
        ),
    },
    Scope {
        domain: "identity",
        power: WRITE,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "プロフィール・プロフ帳・ステータス・プライバシー設定を変更する（パスワード・メールアドレス・外部サービス連携・このデバイスのアカウントは変更できないよ）",
            "Change your profile, profile book, status and privacy settings (never your password, email address, linked services or the accounts on your device)",
        ),
    },
    Scope {
        domain: "wallet",
        power: READ,
        sensitive: true,
        bots: Bots::No,
        words: ("コイン残高・取引履歴・収益を見る", "See your coin balance, transaction history and earnings"),
    },
    Scope {
        domain: "wallet",
        power: WRITE,
        sensitive: true,
        bots: Bots::No,
        words: (
            "コインを使う・デイリーボーナスやミッションの報酬、ドロップに入っているコインを受け取る（コインの購入や出金はできないよ）",
            "Spend coins, claim the daily bonus, collect mission rewards and the coins in drops left for you (never buys coins or cashes out)",
        ),
    },
    Scope {
        domain: "social",
        power: READ,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "ともだち・ともだちリクエスト・フォロー・フォロワー・シェア先（親しいともだちを含む）・ブロックした人・招待リンクを見る",
            "See your friends, friend requests, follows and followers, your circles (close friends included), block list and invite link",
        ),
    },
    Scope {
        domain: "social",
        power: WRITE,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "ともだちリクエストやフォローの送信・承認、ともだちやフォロワーの削除、鍵アカウントの切り替え、シェア先の編集、ブロック、バンプやノックの送信",
            "Send and answer friend and follow requests, remove friends and followers, lock your account, edit your circles, block people, send bumps and knocks",
        ),
    },
    // The inbox repeats what other domains sent: who wrote, where a friend arrived.
    Scope {
        domain: "notify",
        power: READ,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "通知設定と未読数を見る。通知の内容（メッセージの冒頭や見守りアラートを含む）を読むには、チャットと位置情報の許可も必要だよ",
            "See your notification settings and unread count. Reading the notifications themselves, which quote messages and place alerts, also takes the chat and location permissions",
        ),
    },
    Scope {
        domain: "notify",
        power: WRITE,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "通知を既読・削除する、通知設定やミュートを変更する",
            "Mark notifications read, delete them, change notification settings and mutes",
        ),
    },
    // Notes and stories can be tagged with the place they were posted from.
    Scope {
        domain: "notes",
        power: READ,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたが見られるノート・ストーリー・タイムラインを読む。投稿に付けられた場所（位置情報）も含まれるよ",
            "Read the notes, stories and timelines you can see, including the places posts are tagged with",
        ),
    },
    Scope {
        domain: "notes",
        power: WRITE,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたとしてノートやストーリーを投稿・削除する、いいね・リノートする",
            "Post and delete notes and stories as you, like and renote",
        ),
    },
    // Photos of people and, for friends who may see it, where they were taken.
    Scope {
        domain: "moments",
        power: READ,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたとともだちの「いまの瞬間」（写真・リアクション・カレンダー）と2秒Vlogを見る。ともだちの撮影場所を見るには位置情報の許可も必要だよ",
            "See your and your friends' moments (photos, reactions, calendar) and 2-second vlogs. Seeing where friends took theirs also takes the location permission",
        ),
    },
    Scope {
        domain: "moments",
        power: WRITE,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたとして「いまの瞬間」や2秒Vlogを投稿・削除する、リアクションする、RealMojiや設定を変更する",
            "Post and delete moments and 2-second vlogs as you, react to them, change your RealMoji and settings",
        ),
    },
    Scope {
        domain: "spaces",
        power: READ,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "スペースと、今だれが中にいるかを見る。グループのたまり場も見るには、チャットを読む許可も必要だよ",
            "See audio rooms and who is inside them right now. The voice rooms of your groups also take the permission to read chats",
        ),
    },
    Scope {
        domain: "spaces",
        power: WRITE,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "スペースの予定の変更・終了・進行、スペースへの招待（入室して聞く・話すことはできないよ。たまり場の通知を止めるには、チャットを読む許可も必要だよ）",
            "Change, end and moderate your rooms and invite people to them (cannot enter a room to listen or talk; silencing the voice room of a group also takes the permission to read chats)",
        ),
    },
    // Announces a room, to everybody if it is public: `spaces:write` speaks of changing rooms, not of new ones.
    Scope {
        domain: "spaces",
        power: "schedule",
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたの名前でスペースを予定する、そのスペースに人を招待する",
            "Plan audio rooms in your name and invite people to them",
        ),
    },
    // Hears everybody inside and speaks as the person: `spaces:write` says that it cannot.
    Scope {
        domain: "spaces",
        power: "join",
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたとしてスペースに出入りして、中の人の声を聞く、あなたが話せるところで話す。その場でスペースを開いて人を招待すること、予定したスペースを始めること、ステージへの招待に答えることも含まれるよ。グループのたまり場に入るには、チャットを読む許可も必要だよ",
            "Enter and leave audio rooms as you, hear everybody inside and speak where you can. Includes opening a room on the spot and inviting people to it, starting the rooms you planned and answering invitations to the stage. Entering the voice room of a group also takes the permission to read chats",
        ),
    },
    // Who watches which stream, and who is in whose chat.
    Scope {
        domain: "live",
        power: READ,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "ライブ配信・チャット・アンケート・クリップと、あなたの配信の視聴者や分析を見る（配信キーの取得や限定公開の配信の再生はできないよ。ギフトの履歴にはコインの許可も必要だよ）",
            "See live streams, their chat, polls and clips, and who is watching your own streams and how they did (never your stream key, and it cannot play a restricted stream; gift history also takes the coin permission)",
        ),
    },
    Scope {
        domain: "live",
        power: WRITE,
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "配信の作成・編集・終了・削除、あなたとしてチャットに投稿、チャットのモデレーション、アンケート、クリップの作成（配信の開始、配信キーやオーバーレイの管理、モデレーターの任命はできないよ。ギフトを送るにはコインの許可も必要だよ）",
            "Create, edit, end and delete your streams, chat as you, moderate chats, run polls and cut clips (cannot go on air, get your stream key, manage overlays or appoint moderators; sending gifts also takes the coin permission)",
        ),
    },
    // The key is a credential and going on air is in the person's name: apart from `live:write`.
    Scope {
        domain: "live",
        power: "broadcast",
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたの配信を始める、視聴者をほかの配信に送る（レイド）、専用の配信キーを取得・再発行する。配信キーがあれば、あなたとして配信できるよ。連携やトークンを止めると、そのキーはすぐに使えなくなるよ。あなたの配信キーは見られないし、変わらないよ",
            "Go on air on your streams, send your audience to another stream (a raid), and get or replace a stream key of its own, which is all it takes to broadcast as you. That key stops working at once when its access ends. It never sees your own stream key, which stays the same",
        ),
    },
    // Moderators outlast the token, and an overlay's address is a credential: apart from `live:write` too.
    Scope {
        domain: "live",
        power: "manage",
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたの配信チャンネルのモデレーターを任命・解任する、配信のオーバーレイを作成・変更・削除する、オーバーレイ専用のURLを取得・再発行する。URLを知っていれば、だれでもそのオーバーレイを見られるよ。連携やトークンを止めると、そのURLはすぐに使えなくなるよ。あなたのURLは見られないし、変わらないよ。任命されたモデレーターはそのまま残るよ",
            "Appoint and dismiss the moderators of your live channels, create, change and delete your stream overlays, and get or replace overlay addresses of its own. Whoever has an address sees that overlay. Those addresses stop working at once when its access ends. It never sees your own addresses, which stay the same. Moderators it appointed stay",
        ),
    },
    Scope {
        domain: "feed",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "ニュースとフィードの設定を見る。アクティビティログ・ともだちのフィード・マップストーリー（ともだちがいた場所を含む）には位置情報の許可も必要だよ",
            "See news and feed settings. The activity log, your friends' feed and map stories, which show where friends were, also take the location permission",
        ),
    },
    Scope {
        domain: "feed",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "アクティビティの削除や公開範囲の変更、ニュースの好みを変更する",
            "Delete activity entries, change who sees them, tune news preferences",
        ),
    },
    Scope {
        domain: "video",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "チャンネル・動画・再生リスト・視聴履歴・アナリティクスを見る",
            "See channels, videos, playlists, your watch history and analytics",
        ),
    },
    Scope {
        domain: "video",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "動画やチャンネルの作成・編集・削除、チャンネル登録、ウォッチパーティーの操作",
            "Create, edit and delete videos and channels, subscribe, run watch parties",
        ),
    },
    Scope {
        domain: "engagement",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "コメント・リアクション・ブックマーク・リアクションの設定を見る",
            "See comments, reactions, what you saved, your collections and your reaction settings",
        ),
    },
    Scope {
        domain: "engagement",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "あなたとしてコメント・リアクション・ブックマーク・通報をし、あなたの投稿へのリアクションの設定を変える",
            "Comment, react, save and report as you, make collections, and change which reactions your posts take",
        ),
    },
    Scope {
        domain: "media",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: ("アップロードしたファイルの情報を見る", "See the files you uploaded"),
    },
    Scope {
        domain: "media",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: ("ファイルをアップロード・削除する", "Upload and delete files"),
    },
    Scope {
        domain: "stamp",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: ("スタンプショップとあなたのスタンプを見る", "See the stamp store and your stamps"),
    },
    Scope {
        domain: "stamp",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "スタンプの入手・購入・並べ替え、スタンプパックの作成",
            "Get, buy and arrange stamps, create stamp packs",
        ),
    },
    Scope {
        domain: "emoji",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: ("カスタム絵文字を見る", "See custom emoji"),
    },
    Scope {
        domain: "emoji",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: ("カスタム絵文字を申請・管理する", "Submit and manage custom emoji"),
    },
    Scope {
        domain: "search",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: ("検索する、検索履歴を見る", "Search, and see your search history"),
    },
    Scope {
        domain: "search",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: ("検索履歴を削除・一時停止する", "Delete or pause your search history"),
    },
    Scope {
        domain: "ask",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: ("質問箱に届いた質問と回答を見る", "See the questions in your question box and your answers"),
    },
    Scope {
        domain: "ask",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: ("質問を送る・回答する、ほめ投票に参加する", "Ask and answer questions, take part in compliment polls"),
    },
    Scope {
        domain: "school",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: ("時間割・勉強記録・テスト予定を見る", "See your timetable, study logs and exams"),
    },
    Scope {
        domain: "school",
        power: WRITE,
        sensitive: false,
        bots: Bots::Demo,
        words: ("時間割・勉強記録・テスト予定を編集する", "Edit your timetable, study logs and exams"),
    },
    Scope {
        domain: "plans",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "ひま状況・あそぶ予定・日程調整・記念日・割り勘の記録を見る",
            "See free-time status, plans, date polls, anniversaries and cost splits",
        ),
    },
    Scope {
        domain: "plans",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "予定や日程調整の作成・参加・回答、ひま状況の変更、割り勘の記録（コインは動かないよ）",
            "Create, join and answer plans and date polls, change your free-time status, record cost splits (no coins move)",
        ),
    },
    Scope {
        domain: "community",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "参加しているコミュニティとその投稿・イベント・メンバーを見る",
            "See your communities, their posts, events and members",
        ),
    },
    Scope {
        domain: "community",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "コミュニティへの参加・投稿・イベント参加・管理（匿名投稿の投稿者を明かすことはできないよ）",
            "Join communities, post, attend events and moderate (never reveals who wrote an anonymous post)",
        ),
    },
    Scope {
        domain: "shorts",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "ショートのフィード、みんなのショート、保存・いいねしたショート、自分のショートとその分析を見る",
            "See short video feeds, people's shorts, the shorts you saved or liked, your own shorts and their analytics",
        ),
    },
    Scope {
        domain: "shorts",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "ショートの投稿・編集・削除・保存、視聴の記録、「興味なし」の設定",
            "Post, edit, delete and save shorts, record what you watched, mark shorts as not interesting",
        ),
    },
    Scope {
        domain: "quest",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "レベル・XP・ミッション・バッジ・ストリーク・ランキングを見る",
            "See your level, XP, missions, badges, streaks and leaderboards",
        ),
    },
    Scope {
        domain: "quest",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "ミッションの入れ替え、バッジと称号の表示設定（ミッションの報酬の受け取りとストリーク復活にはコインの許可も必要だよ）",
            "Reroll missions, choose the badges and title you show (collecting mission rewards and restoring a streak also need the coin permission)",
        ),
    },
    Scope {
        domain: "federation",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "他のサーバー（Misskey・Mastodonなど）との連合の設定、他のサーバーのフォロワーとフォロー中のアカウントを見る・探す",
            "See your federation settings (Misskey, Mastodon and other servers), your followers and the accounts you follow there, and look accounts up",
        ),
    },
    Scope {
        domain: "federation",
        power: WRITE,
        sensitive: false,
        bots: Bots::Demo,
        words: (
            "他のサーバーのアカウントをフォロー・フォロー解除・ブロックする、フォロワーを外す（連合のオン・オフと鍵の更新はできないよ）",
            "Follow, unfollow and block accounts on other servers, remove followers (never turns federation on or off, never renews its key)",
        ),
    },
    Scope {
        domain: "realtime",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: ("リアルタイム接続先の情報を取得する", "Look up the realtime endpoints"),
    },
    Scope {
        domain: "dev",
        power: READ,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "自分で作ったWebhookとその配信ログ、API利用状況を見る。配信ログの内容は、そのイベントを読める許可がある場合のみ見られるよ",
            "See the webhooks made with this same access, their delivery log and API usage. A delivery in the log can be read only with the permissions its event needs",
        ),
    },
    Scope {
        domain: "dev",
        power: WRITE,
        sensitive: false,
        bots: Bots::Yes,
        words: (
            "あなたに起きたことを、起きるたびに外部のサーバーへ送る設定（Webhook）を作る・変える・消す。送られるのは、ほかに許可した範囲のことだけだよ",
            "Set up webhooks, which send what happens on your account to an outside server as it happens. Only what the other permissions let it see is sent",
        ),
    },
    // What a developer's script or deploy tool needs, in one: a build that submits a manifest needs one permission and
    // gets no more of the account.
    Scope {
        domain: "dev",
        power: "apps",
        sensitive: true,
        bots: Bots::Yes,
        words: (
            "あなたが開発しているアプリとボット、ミニアプリの審査状況を見る、ボットのプロフィールを変える・ボットを止める・また動かす、ミニアプリの設定（マニフェスト）を変えて審査に出す。対象はあなたのアプリとボットのすべてだよ。止めたボットは動かなくなるよ。公開中のミニアプリの変更は、審査に通ってから反映されるよ。リダイレクトURIの変更、アプリやボットの作成・削除、シークレットの取得はできないよ",
            "See the applications and bots you develop and the review of your mini apps, change a bot's profile and switch it off and on, and change a mini app's manifest and submit it for review. This covers every application and bot of yours. A bot that is switched off stops working. A change to a published mini app takes effect once the review approves it. Cannot change redirect URIs, create or delete an application or a bot, or get a secret",
        ),
    },
];

impl Scope {
    fn name(&self) -> String {
        format!("{}:{}", self.domain, self.power)
    }

    fn info(&self) -> ScopeInfo {
        let (ja, en) = self.words;
        ScopeInfo {
            scope: self.name(),
            domain: self.domain.to_owned(),
            power: self.power.to_owned(),
            includes: included(&self.name()).into_iter().collect(),
            description: LocalizedText { ja: ja.to_owned(), en: en.to_owned(), ..Default::default() }.into(),
            sensitive: self.sensitive,
            for_bots: self.bots == Bots::Yes,
            ..Default::default()
        }
    }
}

/// The catalogue's entry of `scope`.
fn entry(scope: &str) -> Option<&'static Scope> {
    let (domain, power) = scope.split_once(':')?;
    SCOPES.iter().find(|entry| entry.domain == domain && entry.power == power)
}

/// Every scope, in catalogue order.
pub fn catalogue() -> Vec<ScopeInfo> {
    SCOPES.iter().map(Scope::info).collect()
}

/// What the bridge hands a mini app by itself (`docs/develop/miniapps.md`):
/// these three open no API and no application asks for them on the consent
/// screen. `(scope, ja, en)`.
const BRIDGE: &[(&str, &str, &str)] = &[
    (
        PROFILE,
        "あなたの表示名とアイコンを見る（このアプリ専用のIDつき。ユーザー名は見えないよ）",
        "See your display name and picture, with an ID of yours for this app only (never your username)",
    ),
    (
        FRIENDS,
        "あなたがその都度選んだともだちの表示名とアイコンを見る（ともだちの一覧は見えないよ）",
        "See the display name and picture of the friends you pick each time (never your friend list)",
    ),
    (
        ACCOUNT,
        "このアプリのサーバーが、このアプリ専用のIDであなたを確認できるようにする（Tokulyのアカウントは使えないよ）",
        "Let this app's server recognise you by your ID for this app (it cannot use your Tokuly account)",
    ),
];
pub(crate) const PROFILE: &str = "profile";
pub(crate) const FRIENDS: &str = "friends";
/// What asking a person for a payment takes (`payments.rs`).
pub(crate) const WALLET_WRITE: &str = "wallet:write";
pub(crate) const ACCOUNT: &str = "account";

/// Every scope a mini app's manifest may ask for: the bridge's, then the API's.
pub fn mini_app_catalogue() -> Vec<ScopeInfo> {
    let bridge = BRIDGE.iter().map(|(scope, ja, en)| ScopeInfo {
        scope: (*scope).to_owned(),
        description: LocalizedText { ja: (*ja).to_owned(), en: (*en).to_owned(), ..Default::default() }.into(),
        ..Default::default()
    });
    bridge.chain(catalogue()).collect()
}

/// Checks the scopes a manifest names and returns each once, in catalogue
/// order, without a read that a write of the same domain includes. None is
/// allowed: such a mini app only shares cards.
pub fn validate_mini_app(requested: &[String]) -> AppResult<Vec<String>> {
    let all = mini_app_catalogue();
    if let Some(unknown) = requested.iter().find(|asked| !all.iter().any(|info| info.scope == **asked)) {
        bail!(invalid, "SCOPE_UNKNOWN", "unknown scope {unknown:?}");
    }
    let kept = normalize(requested);
    Ok(all.into_iter().map(|info| info.scope).filter(|scope| kept.as_slice().contains(scope)).collect())
}

/// Whether `held` covers `scope`: by name, or by one that includes it.
pub fn includes(held: &[String], scope: &str) -> bool {
    Scopes::new(held).allows(scope)
}

/// `scopes` with those they include.
pub(crate) fn with_implied(scopes: &[String]) -> Vec<String> {
    scopes.iter().cloned().chain(scopes.iter().filter_map(|scope| included(scope))).collect()
}

/// Whether somebody who asks for `now` instead of `was` asks for less: only then is there anything to take out of what
/// people allowed, which is to be looked for among all of them.
pub(crate) fn asks_for_less(was: &[String], now: &[String]) -> bool {
    !Scopes::new(with_implied(now)).covers(&Scopes::new(with_implied(was)))
}

/// The catalogue entry of one scope, as it is shown.
pub fn find(scope: &str) -> Option<ScopeInfo> {
    entry(scope).map(Scope::info)
}

/// Whether a bot token may hold `scope`; `demo` when the bot belongs to a
/// demo operator ([`Bots`]).
pub fn allowed_for_bots(scope: &str, demo: bool) -> bool {
    entry(scope).is_some_and(|scope| match scope.bots {
        Bots::Yes => true,
        Bots::Demo => demo,
        Bots::No => false,
    })
}

/// The entries of `scopes` in catalogue order, for the consent screen, a mini
/// app's sheet and the list of what a person allowed.
pub fn describe(scopes: &[String]) -> Vec<ScopeInfo> {
    mini_app_catalogue().into_iter().filter(|info| scopes.contains(&info.scope)).collect()
}

/// Checks scopes named by a client: each must be in the catalogue, and
/// there must be at least one. One that another of them already includes
/// is dropped.
pub fn validate(requested: &[String]) -> AppResult<Scopes> {
    ensure!(!requested.is_empty(), invalid, "SCOPES_REQUIRED", "choose at least one scope");
    for scope in requested {
        ensure!(find(scope).is_some(), invalid, "SCOPE_UNKNOWN", "unknown scope {scope:?}");
    }
    Ok(normalize(requested))
}

fn normalize(scopes: &[String]) -> Scopes {
    let implied: Vec<String> = scopes.iter().filter_map(|scope| included(scope)).collect();
    Scopes::new(scopes.iter().filter(|scope| !implied.contains(scope)).cloned())
}

/// Parses an OAuth `scope` parameter (space separated). `Err` holds the
/// first entry that is not a known scope.
pub fn parse_oauth(scope: &str) -> Result<Scopes, String> {
    let requested: Vec<String> = scope.split_ascii_whitespace().map(str::to_owned).collect();
    match requested.iter().find(|scope| find(scope).is_none()) {
        Some(unknown) => Err(unknown.clone()),
        None => Ok(normalize(&requested)),
    }
}

#[cfg(test)]
mod tests {
    use tokuly_core::api_tokens::{Access, access_for, is_scope};

    use super::*;

    #[test]
    fn the_catalogue_is_well_formed_and_worded_in_both_languages() {
        let all = catalogue();
        let mut names: Vec<&str> = all.iter().map(|s| s.scope.as_str()).collect();
        names.sort();
        names.dedup();
        assert_eq!(names.len(), all.len(), "no scope is listed twice");
        for scope in &all {
            assert!(is_scope(&scope.scope), "{}", scope.scope);
            let text = scope.description.as_option().unwrap();
            assert!(!text.ja.is_empty() && !text.en.is_empty(), "{}", scope.scope);
            assert_eq!(scope.scope, format!("{}:{}", scope.domain, scope.power));
            let reading = (scope.power == WRITE).then(|| format!("{}:{READ}", scope.domain));
            assert_eq!(scope.includes, Vec::from_iter(reading), "only writing includes another: {}", scope.scope);
        }
        assert!(find("admin:read").is_none() && find("admin:write").is_none(), "no token moderates");
    }

    #[test]
    fn the_location_scope_says_it_shares_live_location() {
        let geo = find("geo:read").unwrap();
        let text = geo.description.as_option().unwrap();
        assert!(geo.sensitive);
        assert!(text.ja.contains("現在地") && text.ja.contains("リアルタイム"), "{}", text.ja);
        assert!(text.en.contains("live location"), "{}", text.en);
        // And it is the scope the location RPCs actually need.
        assert_eq!(
            access_for("/tokuly.geo.v1.LocationService/WatchFriendLocations"),
            Some(Access::Scopes(vec!["geo:read".into()]))
        );
        assert_eq!(catalogue()[0].scope, "geo:read", "location leads the consent screen");
    }

    #[test]
    fn requested_scopes_must_be_known() {
        let ok = validate(&["notes:read".into(), "notes:write".into(), "geo:read".into()]).unwrap();
        assert_eq!(ok.as_slice(), ["geo:read", "notes:write"], "a read included in a write is dropped");
        assert_eq!(validate(&[]).unwrap_err().reason, "SCOPES_REQUIRED");
        // A named power is kept beside the levels of its domain: neither includes the other.
        let ok = validate(&["live:read".into(), "live:write".into(), "live:broadcast".into(), "live:manage".into()])
            .unwrap();
        assert_eq!(ok.as_slice(), ["live:broadcast", "live:manage", "live:write"]);
        for bad in ["admin:write", "notes", "notes:delete", "notes:broadcast", "nope:read", ""] {
            assert_eq!(validate(&[bad.to_owned()]).unwrap_err().reason, "SCOPE_UNKNOWN", "{bad}");
        }
    }

    #[test]
    fn a_manifest_asks_for_any_scope_of_the_api_and_the_bridges_three() {
        let asked = ["wallet:write", "friends", "chat:read", "profile", "chat:write", "friends"].map(str::to_owned);
        assert_eq!(validate_mini_app(&asked).unwrap(), ["profile", "friends", "chat:write", "wallet:write"]);
        assert!(validate_mini_app(&[]).unwrap().is_empty());
        for bad in ["admin:write", "miniapp:account", "nope"] {
            assert_eq!(validate_mini_app(&[bad.to_owned()]).unwrap_err().reason, "SCOPE_UNKNOWN", "{bad}");
        }
        // No application asks for the bridge's three on the consent screen.
        for bridge in [PROFILE, FRIENDS, ACCOUNT] {
            assert!(find(bridge).is_none() && validate(&[bridge.to_owned()]).is_err(), "{bridge}");
        }
        let marked: Vec<bool> =
            describe(&["profile".into(), "wallet:write".into()]).iter().map(|scope| scope.sensitive).collect();
        assert_eq!(marked, [false, true]);
    }

    #[test]
    fn a_write_includes_the_read_of_its_domain_only() {
        let held = ["chat:write", "geo:read", "live:write"].map(str::to_owned);
        for (scope, covered) in [
            ("chat:write", true),
            ("chat:read", true),
            ("geo:read", true),
            ("geo:write", false),
            ("notes:read", false),
            ("live:broadcast", false),
            ("live:manage", false),
            ("geo:import", false),
        ] {
            assert_eq!(includes(&held, scope), covered, "{scope}");
        }
    }

    #[test]
    fn oauth_scope_strings_are_space_separated() {
        assert_eq!(parse_oauth("notes:read  geo:read").unwrap().to_string(), "geo:read notes:read");
        assert!(parse_oauth("").unwrap().is_empty());
        assert_eq!(parse_oauth("notes:read admin:read"), Err("admin:read".to_owned()));
        let described = describe(&["notes:write".into(), "geo:read".into()]);
        assert_eq!(described.iter().map(|s| s.scope.as_str()).collect::<Vec<_>>(), ["geo:read", "notes:write"]);
    }

    /// A scope is offered only where the API has been gone through: every
    /// scope of the catalogue is what some classified RPC needs, and every
    /// scope an RPC needs can be granted.
    #[test]
    fn the_catalogue_and_the_access_table_agree() {
        let needed: std::collections::BTreeSet<String> = tokuly_core::api_access::classified()
            .filter_map(|(_, access)| match access {
                Access::Scopes(scopes) | Access::AnyScope(scopes) | Access::OwnToken(scopes) => Some(scopes),
                _ => None,
            })
            .flatten()
            .collect();
        let offered: std::collections::BTreeSet<String> = catalogue().into_iter().map(|scope| scope.scope).collect();
        assert_eq!(offered, needed);
        for gone in ["live:admin", "admin:read"] {
            assert!(find(gone).is_none(), "{gone}");
        }
    }

    #[test]
    fn the_wording_says_what_a_scope_reveals_and_what_it_cannot_do() {
        let en = |scope: &str| find(scope).unwrap().description.as_option().unwrap().en.clone();
        assert!(find("notify:read").unwrap().sensitive);
        assert!(en("notify:read").contains("chat and location"));
        assert!(en("feed:read").contains("where friends were"));
        assert!(en("identity:read").contains("how far away"));
        assert!(en("geo:write").contains("Never sends or ends an SOS"));
        assert!(en("geo:write").contains("still has coins in it also needs the coin permission"));
        // Bringing in history is in no other scope's words, and whose imports it reaches is in its own.
        assert!(!en("geo:write").contains("history from") && find("geo:import").unwrap().sensitive);
        for said in ["Bring location history from other services", "what this app brought in", "Never shows friends"] {
            assert!(en("geo:import").contains(said), "{said}");
        }
        assert!(en("identity:write").contains("linked services"));
        // What going on air takes is in no other scope's words, and whose key it is and when that ends is in its own.
        assert!(en("live:write").contains("cannot go on air, get your stream key"));
        assert!(find("live:broadcast").unwrap().sensitive);
        for said in ["Go on air", "raid", "a stream key of its own", "stops working at once when its access ends"] {
            assert!(en("live:broadcast").contains(said), "{said}");
        }
        assert!(
            en("live:write").contains("cannot") && en("live:write").contains("manage overlays or appoint moderators")
        );
        assert!(find("live:manage").unwrap().sensitive);
        for said in [
            "Appoint and dismiss",
            "overlay addresses of its own",
            "stop working at once",
            "Moderators it appointed stay",
        ] {
            assert!(en("live:manage").contains(said), "{said}");
        }
        // A consent to change rooms was never one to announce them.
        assert!(en("spaces:write").starts_with("Change, end and moderate your rooms"));
        assert!(en("spaces:write").contains("cannot enter a room to listen or talk"));
        for said in
            ["Enter and leave", "hear everybody inside and speak", "opening a room on the spot and inviting people"]
        {
            assert!(en("spaces:join").contains(said), "{said}");
        }
        assert!(en("spaces:schedule").contains("Plan audio rooms in your name and invite people"));
        assert!(find("dev:apps").unwrap().sensitive);
        for said in [
            "every application and bot of yours",
            "switch it off and on",
            "submit it for review",
            "Cannot change redirect",
        ] {
            assert!(en("dev:apps").contains(said), "{said}");
        }
        assert!(en("wallet:write").contains("never buys coins or cashes out"));
        assert!(en("wallet:write").contains("collect mission rewards and the coins in drops left for you"));
        assert!(en("quest:write").contains("collecting mission rewards and restoring a streak also need the coin"));
        assert!(find("notes:read").unwrap().sensitive && en("notes:read").contains("places"));
    }

    #[test]
    fn bots_write_to_people_but_get_no_money_location_school_or_federation() {
        for scope in ["wallet:read", "wallet:write", "geo:write", "geo:import", "school:write", "federation:write"] {
            assert!(!allowed_for_bots(scope, false), "{scope}");
        }
        let closed: Vec<String> =
            catalogue().into_iter().filter(|scope| !scope.for_bots).map(|scope| scope.scope).collect();
        assert_eq!(
            closed,
            ["geo:write", "geo:import", "wallet:read", "wallet:write", "school:write", "federation:write"]
        );
        for scope in [
            "shorts:write",
            "chat:write",
            "social:write",
            "notes:write",
            "engagement:write",
            "stamp:write",
            "live:write",
            "live:broadcast",
            "live:manage",
            "spaces:schedule",
            "spaces:join",
            "dev:apps",
        ] {
            assert!(allowed_for_bots(scope, false), "{scope}");
        }
        for scope in ["chat:read", "notes:read", "geo:read"] {
            assert!(allowed_for_bots(scope, false), "{scope}");
        }
    }

    #[test]
    fn demo_bots_write_everywhere_but_get_no_money_and_no_history() {
        for scope in ["chat:write", "social:write", "geo:write", "school:write", "federation:write"] {
            assert!(allowed_for_bots(scope, true), "{scope}");
        }
        for scope in ["wallet:read", "wallet:write", "geo:import", "chat", "chat:admin"] {
            assert!(!allowed_for_bots(scope, true), "{scope}");
        }
    }
}
