// Hermes has none of the Intl parts the app polyfills (#/lib/intl): tests run without Node's
// own `Intl.Segmenter`, on the app's, so a part the app forgets throws here as on a phone (#1048).
delete (Intl as { Segmenter?: unknown }).Segmenter;
require("#/lib/intl");

// The first screen a file shows loads its modules while a `findBy…` already waits for it: on a busy
// machine longer than the library's one second. Shorter than a test may take (jest's five), so that a
// find that fails still says what it looked for.
require("@testing-library/react-native").configure({ asyncUtilTimeout: 4000 });

// Screens are drawn on a phone, unless a test makes the window another; the preset's is a tablet's.
const phone = { width: 411, height: 914, scale: 2.625, fontScale: 1 };
require("react-native").Dimensions.set({ window: phone, screen: phone });

// The refs of views are nodes with the DOM's own order and boxes; the preset's stand-ins have
// neither. Their order is the one they are drawn in; nothing is laid out, so every box is empty.
interface Drawn {
  return: Drawn | null;
  child: Drawn | null;
  sibling: Drawn | null;
}
Object.assign(require("react-native").View.prototype, {
  compareDocumentPosition(this: { _reactInternals: Drawn }, other: { _reactInternals: Drawn }) {
    const path = (of: Drawn) => {
      const steps: number[] = [];
      for (let at = of; at.return; at = at.return) {
        let index = 0;
        for (let each = at.return.child; each && !same(each, at); each = each.sibling) index++;
        steps.unshift(index);
      }
      return steps;
    };
    // React keeps two of each, the one on screen and the one being drawn.
    const same = (a: Drawn, b: Drawn) => a === b || (a as { alternate?: Drawn }).alternate === b;
    const [here, there] = [path(this._reactInternals), path(other._reactInternals)];
    const at = here.findIndex((step, i) => step !== there[i]);
    return (there[at] ?? 0) < (here[at] ?? 0) ? 2 : 4; // PRECEDING, FOLLOWING
  },
  getBoundingClientRect: () => ({ top: 0, bottom: 0 }),
});

// Japanese that breaks between phrases is drawn with characters nobody sees between its letters. A test reads a screen
// as people do, without them; a test of the breaks themselves asks for the real module (`jest.unmock`).
jest.mock("#/lib/phrases", () => ({
  ...jest.requireActual("#/lib/phrases"),
  keptWhole: (text: string) => text,
}));

// Device modules the screens touch, mocked at the edge.
jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 0,
    getItem: jest.fn((key: string) => store.get(key) ?? null),
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => void store.set(key, value)),
    deleteItemAsync: jest.fn(async (key: string) => void store.delete(key)),
  };
});

// A Japanese phone: the app's first language.
jest.mock("expo-localization", () => ({
  getLocales: jest.fn(() => [{ languageTag: "ja-JP" }]),
  getCalendars: () => [{ timeZone: "Asia/Tokyo" }],
}));

// LiveKit's native side (WebRTC, the system's audio session) of rooms and hangouts.
jest.mock("@livekit/react-native", () => ({
  registerGlobals: jest.fn(),
  VideoView: () => null,
  AndroidAudioTypePresets: { communication: {}, media: {} },
  AudioSession: {
    configureAudio: jest.fn(async () => {}),
    setDefaultRemoteAudioTrackVolume: jest.fn(async () => {}),
    startAudioSession: jest.fn(async () => {}),
    stopAudioSession: jest.fn(async () => {}),
    getAudioOutputs: jest.fn(async () => []),
    selectAudioOutput: jest.fn(async () => {}),
    setAppleAudioConfiguration: jest.fn(async () => {}),
  },
}));

// The camera and microphone capture of going live (native WebRTC).
jest.mock("@livekit/react-native-webrtc", () => ({
  RTCView: () => null,
  mediaDevices: { getUserMedia: jest.fn() },
}));

// The map is the device's (MapLibre): the place finder, which many forms have, draws one.
jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: unknown }) =>
    require("react").createElement(View, null, children);
  return {
    Map: Stub,
    Camera: () => null,
    Marker: Stub,
    StaticMapImageManager: { createImage: jest.fn(async () => "data:image/png;base64,") },
  };
});

// The microphone (`expo-audio`) of voice messages: a recorder a test can look into.
jest.mock("expo-audio", () => ({
  AudioQuality: { HIGH: 96 },
  IOSOutputFormat: { MPEG4AAC: "aac " },
  setAudioModeAsync: jest.fn(async () => {}),
  AudioModule: { AudioRecorder: jest.fn() },
}));

// The phone lies still.
jest.mock("expo-sensors", () => ({
  Accelerometer: {
    setUpdateInterval: jest.fn(),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

// The system's share sheet: nothing was shared with the app unless a test says so.
jest.mock("expo-sharing", () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
  getSharedPayloads: jest.fn(() => []),
  useIncomingShare: jest.fn(() => ({
    sharedPayloads: [],
    resolvedSharedPayloads: [],
    clearSharedPayloads: jest.fn(),
    isResolving: false,
    error: null,
    refreshSharePayloads: jest.fn(),
  })),
}));

// The phone's network state: online, and nothing changes unless a test says so.
jest.mock("expo-network", () => ({
  NetworkStateType: { WIFI: "WIFI", CELLULAR: "CELLULAR" },
  useNetworkState: () => ({ type: "WIFI" }),
  addNetworkStateListener: jest.fn(() => ({ remove: jest.fn() })),
  // Not answered: a test says itself whether there is a network (`onlineManager.setOnline`).
  getNetworkStateAsync: jest.fn(() => new Promise(() => {})),
}));

// The local Swift module behind PushKit and the ring deadline.
jest.mock("expo", () => {
  const expo = jest.requireActual<typeof import("expo")>("expo");
  return {
    ...expo,
    requireNativeModule: jest.fn((name: string) => {
      if (name === "TokulyCallScreen") {
        return {
          voipToken: async () => null,
          endRingingAt: jest.fn(),
          cancelRinging: jest.fn(),
          addListener: jest.fn(() => ({ remove: jest.fn() })),
        };
      }
      return expo.requireNativeModule(name);
    }),
  };
});

// CallKit (iOS) and ConnectionService (Android) of the system's call screen.
jest.mock("react-native-callkeep", () => ({
  __esModule: true,
  default: {
    setup: jest.fn(async () => {}),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    getAudioRoutes: jest.fn(async () => []),
    setAudioRoute: jest.fn(async () => {}),
    displayIncomingCall: jest.fn(),
    endCall: jest.fn(),
    backToForeground: jest.fn(),
  },
}));

// The segmented control's native side (UISegmentedControl): tests render the package's own
// JavaScript control, the one Android uses, whose segments carry their test IDs.
jest.mock("@react-native-segmented-control/segmented-control", () =>
  jest.requireActual("@react-native-segmented-control/segmented-control/js/SegmentedControl.js"),
);

// The native bottom sheet (`@expo/ui`, Compose / SwiftUI): tests see its content while it is
// open, and "sheet-outside" stands for a tap outside it (closes it when it may be closed).
// By default close() runs the callbacks immediately; focused tests can defer onDismiss to model
// the time between the platform's close notification and the completed dismissal.
jest.mock("@expo/ui/community/bottom-sheet", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Pressable, View } = jest.requireActual<typeof import("react-native")>("react-native");
  let deferNextDismissal = false;
  const pendingDismissals: Array<() => void> = [];

  return {
    __esModule: true,
    __deferNextDismissal() {
      deferNextDismissal = true;
    },
    __completeNextDismissal() {
      pendingDismissals.shift()?.();
    },
    __pendingDismissalCount() {
      return pendingDismissals.length;
    },
    __resetDismissals() {
      deferNextDismissal = false;
      pendingDismissals.length = 0;
    },
    default: React.forwardRef<
      { close: () => void },
      {
        index?: number;
        enablePanDownToClose?: boolean;
        children: React.ReactNode;
        onClose?: () => void;
        onDismiss?: () => void;
      }
    >(function BottomSheet({ index, enablePanDownToClose, children, onClose, onDismiss }, ref) {
      const closed = React.useRef(index === -1);
      const onCloseRef = React.useRef(onClose);
      onCloseRef.current = onClose;
      const onDismissRef = React.useRef(onDismiss);
      onDismissRef.current = onDismiss;

      const dismiss = React.useCallback(() => {
        if (closed.current) return;
        closed.current = true;
        onCloseRef.current?.();
        if (deferNextDismissal) {
          deferNextDismissal = false;
          if (onDismissRef.current) {
            pendingDismissals.push(() => onDismissRef.current?.());
          }
        } else {
          onDismissRef.current?.();
        }
      }, []);

      React.useEffect(() => {
        if (index === -1) {
          dismiss();
        } else {
          closed.current = false;
        }
      }, [index, dismiss]);

      React.useImperativeHandle(ref, () => ({ close: dismiss }), [dismiss]);

      // Away, it keeps its content, off screen, as the platform's does.
      return React.createElement(
        View,
        index === -1 ? { style: { display: "none" } } : null,
        React.createElement(Pressable, {
          testID: "sheet-outside",
          onPress: enablePanDownToClose ? dismiss : undefined,
        }),
        children,
      );
    }),
  };
});

// Sheets are drawn at a portal's host, in the root layout or in a modal (`#/components/sheet`). A test
// that draws the host has them there, as on a phone; one of a screen or a part alone, which has none,
// has them where they are written.
jest.mock("@rn-primitives/portal", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const real = jest.requireActual<typeof import("@rn-primitives/portal")>("@rn-primitives/portal");
  const listeners = new Set<() => void>();
  const hosts: (string | undefined)[] = [];
  const changed = () => {
    for (const listener of listeners) listener();
  };
  const listen = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return {
    PortalHost: ({ name }: { name?: string }) => {
      React.useLayoutEffect(() => {
        hosts.push(name);
        changed();
        return () => {
          hosts.splice(hosts.indexOf(name), 1);
          changed();
        };
      }, [name]);
      return React.createElement(real.PortalHost, { name });
    },
    Portal: (props: import("react").ComponentProps<typeof real.Portal>) => {
      const hosted = React.useSyncExternalStore(listen, () => hosts.includes(props.hostName));
      // A host is written after what it draws: whether there is one is known once both are there.
      const [settled, settle] = React.useState(false);
      React.useLayoutEffect(() => settle(true), []);
      // What was drawn at a host goes with it.
      const was = React.useRef(false);
      was.current ||= hosted;
      if (!settled) return null;
      return was.current ? React.createElement(real.Portal, props) : props.children;
    },
  };
});

// The Lottie player is a native view. What was asked of any of them: `playerPause` of the module.
jest.mock("lottie-react-native", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  const playerPause = jest.fn();
  return {
    __esModule: true,
    playerPause,
    default: class LottieView extends React.Component<object> {
      play = jest.fn();
      pause = playerPause;
      resume = jest.fn();
      reset = jest.fn();
      override render() {
        return React.createElement(View, this.props);
      }
    },
  };
});

// Toasts (`sonner-native`, drawn with Reanimated): tests read what was said from the mocks,
// `expect(toast.success).toHaveBeenCalledWith(…)`, or whatever the kind from `said`
// (`#/testing/overlays`): the message, and its description when it has one.
jest.mock("sonner-native", () => {
  const said = jest.fn();
  const say = (message: string, data?: { description?: string }) => {
    if (data?.description === undefined) said(message);
    else said(message, data.description);
  };
  const toast = Object.assign(jest.fn(say), {
    __said: said,
    success: jest.fn(say),
    error: jest.fn(say),
    info: jest.fn(say),
    warning: jest.fn(say),
    loading: jest.fn(),
    custom: jest.fn(),
    promise: jest.fn(),
    dismiss: jest.fn(),
    wiggle: jest.fn(),
  });
  return { __esModule: true, toast, Toaster: () => null };
});

// `confirm()` questions left open by one test, and its toasts, never reach the next.
afterEach(() => {
  require("#/components/confirm").resetConfirms();
  const { toast } = jest.requireMock<typeof import("sonner-native")>("sonner-native");
  jest.mocked(toast).mockClear();
  (toast as unknown as { __said: jest.Mock }).__said.mockClear();
  for (const kind of ["success", "error", "info", "warning", "dismiss"] as const) {
    jest.mocked(toast[kind]).mockClear();
  }
});

// The native pager (ViewPager2, UIPageViewController): tests see the page on screen only, as a
// person does; `setPage` (a tap on the rail) moves it and says so, as the pager does.
jest.mock("react-native-pager-view", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  const Pager = React.forwardRef<
    unknown,
    {
      initialPage?: number;
      testID?: string;
      children: React.ReactNode;
      onPageSelected?: (event: { nativeEvent: { position: number } }) => void;
    }
  >(function Pager({ initialPage = 0, testID, children, onPageSelected }, ref) {
    const [page, show] = React.useState(initialPage);
    React.useImperativeHandle(ref, () => ({
      setPage(next: number) {
        show(next);
        onPageSelected?.({ nativeEvent: { position: next } });
      },
      setPageWithoutAnimation(next: number) {
        show(next);
      },
    }));
    // A swipe: `fireEvent(pager, "pageSelected", { nativeEvent: { position } })`.
    const swiped = (event: { nativeEvent: { position: number } }) => {
      show(event.nativeEvent.position);
      onPageSelected?.(event);
    };
    return React.createElement(
      View,
      { testID, onPageSelected: swiped } as Record<string, unknown>,
      React.Children.toArray(children)[page],
    );
  });
  return { __esModule: true, default: Pager };
});

// Nothing has a place in tests: what sticks stands in its line there. Its own test gives it places.
jest.mock("#/components/sticks", () => ({
  ...jest.requireActual<typeof import("#/components/sticks")>("#/components/sticks"),
  useSticks: () => ({
    look: () => {},
    around: (scrolling: import("react").ReactNode) => scrolling,
  }),
}));

// Reanimated and Worklets run on the JavaScript thread in tests (their own mocks); Gesture
// Handler's native module is its own mock.
jest.mock("react-native-worklets", () => require("react-native-worklets/src/mock"));

// A screen has its insets from the app's provider; a test that draws one alone has the library's stand-in for it.
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

// The keyboard is native: the library's own mock (views as plain views, the keyboard closed).
jest.mock("react-native-keyboard-controller", () =>
  require("react-native-keyboard-controller/jest"),
);
// What enlarges a photo draws on Reanimated and gestures: tests get the photo in it, and its props to
// call what a tap or two fingers would (`zoom`).
jest.mock("react-native-zoom-toolkit", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    fitContainer: (ratio: number, box: { width: number; height: number }) =>
      box.width / ratio > box.height
        ? { width: box.height * ratio, height: box.height }
        : { width: box.width, height: box.width / ratio },
    ResumableZoom: React.forwardRef(function Zoom(
      props: { children: React.ReactNode },
      ref: React.Ref<unknown>,
    ) {
      React.useImperativeHandle(ref, () => ({ reset() {} }));
      return React.createElement(View, { testID: "zoom", ...props });
    }),
  };
});
// Reanimated on the JavaScript thread: its own setup refuses to start under jest-expo's platforms
// (4.7 initialises CSS animations JS Reanimated does not have), so tests get a still one. Shared
// values are plain objects, animated styles are computed once, animations land at once.
jest.mock("react-native-reanimated", () => {
  const RN = jest.requireActual<typeof import("react-native")>("react-native");
  const React = jest.requireActual<typeof import("react")>("react");
  const chain: unknown = new Proxy(() => chain, { get: () => chain, apply: () => chain });
  const Animated = {
    View: RN.View,
    Text: RN.Text,
    Image: RN.Image,
    ScrollView: RN.ScrollView,
    FlatList: RN.FlatList,
    createAnimatedComponent: <T>(component: T) => component,
  };
  const still = {
    __esModule: true,
    default: Animated,
    ...Animated,
    // One for as long as its component is there, as the real one is.
    useSharedValue: <T>(value: T) =>
      React.useState(() => ({ value, get: () => value, set: () => {} }))[0],
    useDerivedValue: <T>(compute: () => T) => ({ value: compute() }),
    useAnimatedStyle: (style: () => object) => style(),
    useAnimatedProps: (props: () => object) => props(),
    // Called with a view, it is that view's.
    useAnimatedRef: () => Object.assign(() => {}, { current: null }),
    useAnimatedReaction: () => {},
    useAnimatedScrollHandler: () => () => {},
    useScrollOffset: () => ({ value: 0 }),
    useReducedMotion: () => false,
    withTiming: <T>(value: T, _config?: object, landed?: (finished: boolean) => void) => {
      landed?.(true);
      return value;
    },
    withSpring: <T>(value: T) => value,
    withDecay: () => 0,
    withDelay: <T>(_delay: number, value: T) => value,
    withSequence: <T>(...values: T[]) => values.at(-1),
    withRepeat: <T>(value: T) => value,
    cancelAnimation: () => {},
    LayoutAnimationConfig: ({ children }: { children?: import("react").ReactNode }) => children,
    runOnJS:
      <A extends unknown[]>(fn: (...args: A) => unknown) =>
      (...args: A) =>
        fn(...args),
    runOnUI:
      <A extends unknown[]>(fn: (...args: A) => unknown) =>
      (...args: A) =>
        fn(...args),
    interpolate: (value: number) => value,
    interpolateColor: () => "transparent",
    // A worklet keeps the one it was loaded with: a test says where a part stands through this one.
    measure: jest.fn(() => null),
    scrollTo: () => {},
    Extrapolation: { CLAMP: "clamp", EXTEND: "extend", IDENTITY: "identity" },
    ReduceMotion: { System: "system", Always: "always", Never: "never" },
    Easing: new Proxy({}, { get: () => () => () => 0 }),
  };
  // Layout animations (`FadeIn.duration(…)`, `LinearTransition`) and anything else: inert.
  return new Proxy(still, {
    get: (target, key) => (key in target ? target[key as keyof typeof target] : chain),
  });
});
// Asked for once here: the router's test library (`expo-router/testing-library`) puts an empty module in
// its place for whoever asks first after it.
require("react-native-reanimated");
require("react-native-gesture-handler/jestSetup");
// Screens render without the root view of the app's layout: a gesture's detector is its child.
jest.mock("react-native-gesture-handler", () => ({
  ...jest.requireActual<object>("react-native-gesture-handler"),
  GestureDetector: ({ children }: { children: unknown }) => children,
}));
// The platform's slider: a view that hands over the values a test gives it (`valueChange`).
jest.mock("@expo/ui/community/slider", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  const Slider = ({
    onValueChange,
    ...props
  }: {
    onValueChange?(value: number): void;
    testID?: string;
    value?: number;
  }) => createElement(View, { ...props, onValueChange } as object);
  return { __esModule: true, default: Slider, Slider };
});
// A sortable grid is its items in order: tests move them through their accessibility actions.
jest.mock("react-native-sortables", () => {
  const { createElement, Fragment } = jest.requireActual<typeof import("react")>("react");
  const Grid = ({
    data,
    keyExtractor,
    renderItem,
  }: {
    data: unknown[];
    keyExtractor(item: unknown): string;
    renderItem(info: { item: unknown; index: number }): React.ReactNode;
  }) =>
    createElement(
      Fragment,
      null,
      data.map((item, index) =>
        createElement(Fragment, { key: keyExtractor(item) }, renderItem({ item, index })),
      ),
    );
  const Handle = ({ children }: { children: React.ReactNode }) => children;
  return { __esModule: true, default: { Grid, Handle } };
});
// A swipeable row is its content: its actions are reached through accessibility in tests.
jest.mock("react-native-gesture-handler/ReanimatedSwipeable", () => {
  const { createElement, forwardRef } = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  const Swipeable = forwardRef(({ children }: { children: React.ReactNode }, _ref) =>
    createElement(View, null, children),
  );
  return {
    __esModule: true,
    default: Swipeable,
    SwipeDirection: { LEFT: "left", RIGHT: "right" },
  };
});

// The camera is native (Nitro modules the test runner cannot load): a preview that is a view, a
// back camera with three lenses and the permissions granted. A test that drives the camera
// (taking a photo, recording) mocks it itself.
jest.mock("react-native-vision-camera", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    Camera: (props: object) => React.createElement(View, { testID: "camera-preview", ...props }),
    // Read through `#/platform/permissions`; a test of the refused state sets these itself.
    VisionCamera: {
      cameraPermissionStatus: "authorized",
      microphonePermissionStatus: "authorized",
      requestCameraPermission: async () => true,
      requestMicrophonePermission: async () => true,
    },
    useCameraDevice: (position: string) => ({
      position,
      hasFlash: false,
      hasTorch: false,
      minZoom: 1,
      maxZoom: 16,
      zoomLensSwitchFactors: [2, 6],
    }),
    usePhotoOutput: () => ({
      capturePhotoToFile: async () => ({ filePath: "/tmp/camera-photo.jpg" }),
    }),
    useVideoOutput: () => ({ createRecorder: async () => ({}) }),
  };
});

// The web view is native code. A test that needs a page in it says what the page does.
jest.mock("react-native-webview", () => ({ WebView: () => null }));
