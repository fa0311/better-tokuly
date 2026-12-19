import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { CameraScreen } from "../camera-screen";

// The camera itself is the edge (the emulator has none): permissions, outputs and the recorder.
const mockCamera = {
  status: "authorized",
  request: jest.fn(async () => {
    mockCamera.status = "authorized";
    return true;
  }),
};
const mockMicrophone = {
  status: "authorized",
  request: jest.fn(async () => {
    mockMicrophone.status = "authorized";
    return true;
  }),
};
const mockCapture = jest.fn(async () => ({ filePath: "/tmp/photo.jpg" }));
let mockFinish: (path: string) => void = () => {};
const mockRecorder = {
  recordedDuration: 4.2,
  startRecording: jest.fn(async (onFinished: (path: string) => void) => {
    mockFinish = onFinished;
  }),
  stopRecording: jest.fn(async () => mockFinish("/tmp/video.mp4")),
};
const mockCreateRecorder = jest.fn(async () => mockRecorder);

jest.mock("react-native-vision-camera", () => {
  const { View } = require("react-native");
  return {
    Camera: (props: object) =>
      require("react").createElement(View, { testID: "camera-preview", ...props }),
    VisionCamera: {
      get cameraPermissionStatus() {
        return mockCamera.status;
      },
      get microphonePermissionStatus() {
        return mockMicrophone.status;
      },
      requestCameraPermission: () => mockCamera.request(),
      requestMicrophonePermission: () => mockMicrophone.request(),
    },
    useCameraDevice: (position: string) => ({
      position,
      hasFlash: position === "back",
      hasTorch: true,
    }),
    usePhotoOutput: () => ({ capturePhotoToFile: mockCapture }),
    useVideoOutput: () => ({ createRecorder: mockCreateRecorder }),
  };
});

/** The shutter's accessibility actions: `activate` is the tap, `record` the hold. */
const act = (actionName: "activate" | "record") =>
  fireEvent(screen.getByTestId("camera-shutter"), "accessibilityAction", {
    nativeEvent: { actionName },
  });

beforeEach(() => {
  jest.clearAllMocks();
  mockCamera.status = "authorized";
  mockMicrophone.status = "authorized";
});

describe("CameraScreen", () => {
  it("explains why before asking for the camera, then the microphone", async () => {
    mockCamera.status = "not-determined";
    mockMicrophone.status = "not-determined";
    await render(
      <CameraScreen limitSeconds={60} photos onCapture={jest.fn()} onClose={jest.fn()} />,
    );
    expect(await screen.findByText("カメラをつかってもいい？")).toBeOnTheScreen();
    expect(mockCamera.request).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("permission-allow"));
    await waitFor(() => expect(mockMicrophone.request).toHaveBeenCalled());
    expect(await screen.findByTestId("camera-preview")).toBeOnTheScreen();
  });

  it("refused, says so and leads to the settings, with the library and a way out", async () => {
    mockCamera.status = "denied";
    const onChooseImage = jest.fn();
    await render(
      <CameraScreen
        limitSeconds={60}
        photos
        onChooseImage={onChooseImage}
        onCapture={jest.fn()}
        onClose={jest.fn()}
      />,
    );
    expect(await screen.findByText("カメラがオフになってるよ")).toBeOnTheScreen();
    expect(screen.getByTestId("permission-settings")).toBeOnTheScreen();
    await fireEvent.press(screen.getByText("写真をえらぶ"));
    expect(onChooseImage).toHaveBeenCalled();
  });

  it("shows the story limit before anything is recorded, and a tap takes a photo with the flash chosen", async () => {
    const onCapture = jest.fn();
    await render(
      <CameraScreen limitSeconds={60} photos onCapture={onCapture} onClose={jest.fn()} />,
    );
    expect(screen.getByTestId("camera-limit")).toHaveTextContent(
      "タップで写真、長おしで動画！（60秒まで）",
    );
    await fireEvent.press(screen.getByTestId("camera-flash"));
    await act("activate");
    await waitFor(() =>
      expect(onCapture).toHaveBeenCalledWith(
        expect.objectContaining({ uri: "file:///tmp/photo.jpg", kind: "image" }),
      ),
    );
    expect(mockCapture).toHaveBeenCalledWith({ flashMode: "auto" }, {});
  });

  it("records while the shutter is held, stopping at the server's limit", async () => {
    const onCapture = jest.fn();
    await render(
      <CameraScreen limitSeconds={60} photos onCapture={onCapture} onClose={jest.fn()} />,
    );
    await act("record");
    await waitFor(() => expect(mockRecorder.startRecording).toHaveBeenCalled());
    expect(mockCreateRecorder).toHaveBeenCalledWith({ maxDuration: 60 });
    await act("record");
    await waitFor(() =>
      expect(onCapture).toHaveBeenCalledWith(
        expect.objectContaining({ uri: "file:///tmp/video.mp4", kind: "video", duration: 4.2 }),
      ),
    );
    expect(mockCapture).not.toHaveBeenCalled();
  });

  it("stops a recording let go of before the recorder was ready", async () => {
    let ready: (recorder: typeof mockRecorder) => void = () => {};
    mockCreateRecorder.mockImplementationOnce(
      () => new Promise<typeof mockRecorder>((resolve) => (ready = resolve)),
    );
    const onCapture = jest.fn();
    await render(
      <CameraScreen limitSeconds={60} photos onCapture={onCapture} onClose={jest.fn()} />,
    );
    await act("record");
    await act("record");
    ready(mockRecorder);
    await waitFor(() =>
      expect(onCapture).toHaveBeenCalledWith(expect.objectContaining({ kind: "video" })),
    );
  });

  it("only records for a short: a tap starts, a tap stops, up to three minutes", async () => {
    const onCapture = jest.fn();
    await render(
      <CameraScreen limitSeconds={180} photos={false} onCapture={onCapture} onClose={jest.fn()} />,
    );
    expect(screen.getByTestId("camera-limit")).toHaveTextContent(
      "タップで録画スタート！（3分まで）",
    );
    await fireEvent.press(screen.getByTestId("camera-shutter"));
    await waitFor(() => expect(mockCreateRecorder).toHaveBeenCalledWith({ maxDuration: 180 }));
    await fireEvent.press(screen.getByTestId("camera-shutter"));
    await waitFor(() =>
      expect(onCapture).toHaveBeenCalledWith(expect.objectContaining({ kind: "video" })),
    );
  });
});
