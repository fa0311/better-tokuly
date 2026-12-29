/** Talking by voice (`docs/develop/ui.md`), whichever room it happens in: a call, a たまり場, a ルーム. */
export default {
  /** Before going from one to another: what is left, and what follows for it. */
  leave: {
    call: {
      title: "いまの通話からぬける？",
      body: "声で話せるのは、いちどに1つだけだよ。ふたりの通話は、ぬけるとおわるよ。",
    },
    hangout: {
      title: "「{{title}}」から出る？",
      body: "声で話せるのは、いちどに1つだけだよ。たまり場には、いつでももどれるよ。",
    },
    space: {
      title: "「{{title}}」から退出する？",
      body: "声で話せるのは、いちどに1つだけだよ。",
    },
    host: {
      title: "「{{title}}」から退出する？",
      body: "声で話せるのは、いちどに1つだけだよ。ルームは少しだけホストを待ってくれるけど、もどらないと共同ホストにわたるか、おわっちゃう。",
    },
    confirm: {
      call: "ぬけて通話する",
      hangout: "ぬけてたまり場に入る",
      space: "ぬけてルームに入る",
    },
  },
  /** The buttons at the foot of every voice screen, and who is in the room. */
  screen: {
    mute: "マイクをオフ",
    unmute: "マイクをオン",
    cameraOn: "カメラをオン",
    cameraOff: "カメラをオフ",
    switchCamera: "カメラ切り替え",
    cameraNumber: "カメラ {{number}}",
    shareScreen: "画面を共有",
    stopSharing: "画面共有を止める",
    leave: { call: "通話を終了", hangout: "抜ける", space: "退出する" },
    you: "あなた",
    muted: "ミュート中",
    connecting: "つないでるよ…",
    reconnecting: "つなぎなおしてるよ…",
    soundBlocked: "タップして音を出す",
  },
  /** The small player, while the person is elsewhere in the app. */
  small: {
    open: { call: "通話画面にもどる", room: "「{{title}}」を開く" },
    connecting: "つないでるよ…",
    reconnecting: "つなぎなおし中…",
    micOn: "マイクON",
    talking: "だれか話してるよ",
    listening: "聴いてるよ",
  },
  back: { said: "通話がおわったよ。「{{title}}」にもどる？", go: "もどる" },
  noMicrophone: "マイクが使えないみたい。ブラウザの許可を確認してね",
  noCamera: "カメラが使えないみたい。ブラウザの許可を確認してね",
  cameraWhy: "ビデオ通話で、あなたの顔を相手に見せるのに使うよ。",
  withoutCamera: "カメラなしでも、声で話せるよ。",
  deviceFailed: "切りかえられなかったよ",
  devices: {
    title: "マイクとスピーカー",
    body: "えらんだものは、つぎに話すときもそのまま使うよ。",
    microphone: "マイク",
    speaker: "スピーカー",
    noMicrophone: "マイクが見つからないよ。つないでから開きなおしてね",
    systemSpeaker: "このブラウザでは、音はデバイスで決めたスピーカーから出るよ。",
  },
};
