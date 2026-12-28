/** Talking by voice (`docs/develop/ui.md`), whichever room it happens in: a call, a hangout, a room. */
export default {
  /** Before going from one to another: what is left, and what follows for it. */
  leave: {
    call: {
      title: "Leave the call you're in?",
      body: "You can talk in one place at a time. A call between two ends when you leave.",
    },
    hangout: {
      title: "Leave “{{title}}”?",
      body: "You can talk in one place at a time. You can come back to the hangout any time.",
    },
    space: {
      title: "Leave “{{title}}”?",
      body: "You can talk in one place at a time.",
    },
    host: {
      title: "Leave “{{title}}”?",
      body: "You can talk in one place at a time. The room waits a little for its host; after that it goes to a co-host, or ends.",
    },
    confirm: {
      call: "Leave and take the call",
      hangout: "Leave and enter the hangout",
      space: "Leave and join the room",
    },
  },
  back: { said: "The call is over. Back to “{{title}}”?", go: "Go back" },
  noMicrophone: "The microphone isn't available. Check your browser's permission",
  noCamera: "The camera isn't available. Check your browser's permission",
  cameraWhy: "To show you to the others in a video call.",
  deviceFailed: "Couldn't switch",
  devices: {
    title: "Mic and speaker",
    body: "Your choice is kept for the next time you talk too.",
    microphone: "Microphone",
    speaker: "Speaker",
    noMicrophone: "No microphone found. Plug one in and open this again",
    systemSpeaker: "This browser plays through the speaker your device has chosen.",
  },
};
