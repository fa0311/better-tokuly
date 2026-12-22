import {
  AudioModule,
  AudioQuality,
  type AudioRecorder,
  IOSOutputFormat,
  type RecordingOptions,
  setAudioModeAsync,
} from "expo-audio";
import { Platform } from "react-native";
import { deleteFile } from "./transfer";

/**
 * The microphone into a file (`expo-audio`), for voice messages: AAC in an MP4, which every
 * browser plays. The permission is asked for before (`askPermission`).
 */

const SPEECH: Partial<RecordingOptions> = {
  extension: ".m4a",
  sampleRate: 44_100,
  numberOfChannels: 1,
  bitRate: 64_000,
  isMeteringEnabled: true,
  directory: "cache",
  android: { outputFormat: "mpeg4", audioEncoder: "aac" },
  ios: { outputFormat: IOSOutputFormat.MPEG4AAC, audioQuality: AudioQuality.HIGH },
};

/** How often the loudness is read: about fifteen times a second, as the web's recorder does. */
const LEVEL_EVERY_MS = 66;

/**
 * Loudness 0..1 from decibels below full scale. iOS measures the average, which sits low for
 * speech and is lifted so that quiet talking still shows; Android gives the peak.
 */
export function levelOf(decibels: number | undefined): number {
  if (decibels === undefined) return 0;
  return Math.min(1, 10 ** (decibels / 20) * (Platform.OS === "ios" ? 3.2 : 1));
}

export interface Recording {
  uri: string;
  durationSeconds: number;
  /** Every loudness read while it was recorded, 0..1. */
  levels: number[];
}

/** One recording in progress. */
export class VoiceRecorder {
  private readonly levels: number[] = [];
  private readonly meter: ReturnType<typeof setInterval>;
  private ended = false;

  private constructor(
    private readonly recorder: AudioRecorder,
    /** The audio session was set up for recording here, and goes back when it ends. */
    private readonly ownsSession: boolean,
    onLevel: (level: number) => void,
  ) {
    this.meter = setInterval(() => {
      if (!recorder.isRecording) return;
      const level = levelOf(recorder.getStatus().metering);
      this.levels.push(level);
      onLevel(level);
    }, LEVEL_EVERY_MS);
  }

  /**
   * Starts recording. With `inCall` the audio session belongs to a call or a room, which records
   * already: it is left as it is. Rejects when the microphone cannot be had.
   */
  static async start(
    onLevel: (level: number) => void,
    { inCall }: { inCall: boolean },
  ): Promise<VoiceRecorder> {
    if (!inCall) await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    const recorder = new AudioModule.AudioRecorder({});
    try {
      await recorder.prepareToRecordAsync(SPEECH);
      recorder.record();
    } catch (error) {
      recorder.release();
      if (!inCall) await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      throw error;
    }
    return new VoiceRecorder(recorder, !inCall, onLevel);
  }

  get elapsedSeconds(): number {
    return this.ended ? 0 : this.recorder.getStatus().durationMillis / 1000;
  }

  /** The app went to the background, where Android gives no sound from the microphone. */
  pause(): void {
    if (!this.ended && this.recorder.isRecording) this.recorder.pause();
  }

  resume(): void {
    if (!this.ended && !this.recorder.isRecording) this.recorder.record();
  }

  private async end(): Promise<string | null> {
    this.ended = true;
    clearInterval(this.meter);
    try {
      await this.recorder.stop();
      return this.recorder.uri;
    } finally {
      this.recorder.release();
      if (this.ownsSession) await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    }
  }

  /** Ends the recording and hands over what was recorded. */
  async stop(): Promise<Recording> {
    const durationSeconds = this.elapsedSeconds;
    const uri = await this.end();
    if (!uri) throw new Error("the recording has no file");
    return { uri, durationSeconds, levels: this.levels };
  }

  /** Throws the recording away. */
  async cancel(): Promise<void> {
    if (this.ended) return;
    const uri = await this.end().catch(() => null);
    if (uri) deleteFile(uri);
  }
}
