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
  back: { said: "通話がおわったよ。「{{title}}」にもどる？", go: "もどる" },
  noMicrophone: "マイクが使えないみたい。ブラウザの許可を確認してね",
  noCamera: "カメラが使えないみたい。ブラウザの許可を確認してね",
  cameraWhy: "ビデオ通話で、あなたの顔を相手に見せるのに使うよ。",
  deviceFailed: "切りかえられなかったよ",
  devices: {
    title: "マイクとスピーカー",
    body: "えらんだものは、つぎに話すときもそのまま使うよ。",
    microphone: "マイク",
    speaker: "スピーカー",
    noMicrophone: "マイクが見つからないよ。つないでから開きなおしてね",
    systemSpeaker: "このブラウザでは、音は端末で決めたスピーカーから出るよ。",
  },
};
