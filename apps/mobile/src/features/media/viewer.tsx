import { media } from "@tokuly/api";
import { useEventListener } from "expo";
import { useVideoPlayer, type VideoPlayer, VideoView } from "expo-video";
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import PagerView from "react-native-pager-view";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { fitContainer, ResumableZoom, type ResumableZoomRefType } from "react-native-zoom-toolkit";
import { BeingChecked, OwnPicture } from "#/components/being-checked";
import { FullScreenModal, useScreenInsets } from "#/components/full-screen-modal";
import { SCRIM_FADE, Scrim } from "#/components/scrim";
import { SystemBars } from "#/components/system-bars";
import { SERVER_URL } from "#/lib/config";
import { useLayout } from "#/lib/layout";
import { pictureUrl } from "#/lib/picture";
import { RECORDED_BUFFER, useRenditionLimit } from "#/lib/playback";
import { type MediaSaid, ViewerControls } from "./viewer-actions";

const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);
const isVideo = (attachment: media.Attachment) => attachment.kind === media.AssetKind.VIDEO;

/** How far down a photo or film is pulled before letting go closes the viewer. */
const PULL_TO_CLOSE = 80;
/** How near its edge a photo is tapped to go to the one beside it. */
const EDGE = 44;
/** How far an enlarged photo is dragged on past its edge to go to the one beside it. */
const PAST_THE_EDGE = 72;

export interface ViewerProps {
  attachments: media.Attachment[];
  /** The one it opens at; nothing while it is closed. */
  index: number | undefined;
  /** The viewer posted them: one that is withheld says so. */
  mine?: boolean;
  /** Where the one at `index` is from: whether it may be saved and sent out goes by it. Nothing while that is not known. */
  said(index: number): MediaSaid | undefined;
  /** A line at the top. */
  note?: string;
  /** What is said under the one at `index`: who sent it, and with which words. */
  caption?(index: number): string | undefined;
  /** The pictures never go into the app's files. */
  memoryOnly?: boolean;
  /** Draws one that is not simply at an address (a secret talk's, opened on this phone); `current` is the one looked at. */
  drawn?(attachment: media.Attachment, current: boolean): ReactElement;
  /** A film has loaded and starts. */
  onPlaying?(): void;
  /** Another one came into view. */
  onMove?(index: number): void;
  onClose(): void;
}

/**
 * Photos and films full screen, as the web's lightbox: swiped from one to the next, pulled down to close. A photo
 * is enlarged with two fingers or a double tap (`react-native-zoom-toolkit`); a film has the player's own controls and
 * plays while it is the one looked at. The system's pager turns the pages: it leaves a finger on a film's time bar to
 * the bar.
 */
export function MediaViewer(props: ViewerProps) {
  return (
    <FullScreenModal visible={props.index !== undefined} animation="fade" onClose={props.onClose}>
      {props.index !== undefined && <Pages {...props} first={props.index} />}
    </FullScreenModal>
  );
}

function Pages({
  attachments,
  first,
  mine = false,
  said,
  note,
  caption,
  memoryOnly = false,
  drawn,
  onPlaying,
  onMove,
  onClose,
}: ViewerProps & { first: number }) {
  const { t } = useTranslation("notes");
  const insets = useScreenInsets();
  const pager = useRef<PagerView>(null);
  const [at, setAt] = useState(first);
  const [enlarged, setEnlarged] = useState(false);
  const pulled = useSharedValue(0);
  const several = attachments.length > 1;
  const step = (by: number) => {
    const next = at + by;
    if (next >= 0 && next < attachments.length) pager.current?.setPage(next);
  };
  const pull = Gesture.Pan()
    .withTestId("pull")
    // An enlarged photo is moved about in itself.
    .enabled(!enlarged)
    .maxPointers(1)
    .activeOffsetY(16)
    .failOffsetX([-16, 16])
    .onUpdate(({ translationY }) => {
      pulled.value = Math.max(0, translationY);
    })
    .onEnd(({ translationY }) => {
      if (translationY > PULL_TO_CLOSE) scheduleOnRN(onClose);
      else pulled.value = withTiming(0);
    });
  const style = useAnimatedStyle(() => ({ flex: 1, transform: [{ translateY: pulled.value }] }));
  return (
    <View className="flex-1 bg-black" testID="media-viewer" accessibilityLabel={t("media.viewer")}>
      <SystemBars on="dark" />
      <GestureDetector gesture={pull}>
        <Animated.View style={style}>
          <PagerView
            ref={pager}
            testID="media-viewer-pages"
            style={{ flex: 1 }}
            initialPage={first}
            // The first sent stands first in every language, as on the web.
            layoutDirection="ltr"
            offscreenPageLimit={1}
            scrollEnabled={!enlarged}
            onPageSelected={({ nativeEvent: { position } }) => {
              setAt(position);
              onMove?.(position);
            }}
          >
            {attachments.map((attachment, index) => {
              const current = index === at;
              const words = (
                <Words text={caption?.(index)} several={several} over={!isVideo(attachment)} />
              );
              return (
                <View
                  key={attachment.assetId || index}
                  collapsable={false}
                  style={{ flex: 1 }}
                  // A screen reader stays with the one looked at.
                  accessibilityElementsHidden={!current}
                  importantForAccessibility={current ? "auto" : "no-hide-descendants"}
                >
                  {Math.abs(index - at) > 1 ? null : isVideo(attachment) ? (
                    <FilmRoom words={words}>
                      {drawn?.(attachment, current) ?? (
                        <AttachedFilm
                          attachment={attachment}
                          current={current}
                          mine={mine}
                          memoryOnly={memoryOnly}
                          onPlaying={onPlaying}
                        />
                      )}
                    </FilmRoom>
                  ) : (
                    <>
                      <Zoom current={current} onEnlarged={setEnlarged} onStep={step}>
                        {drawn?.(attachment, current) ?? (
                          <ViewerPhoto
                            attachment={attachment}
                            mine={mine}
                            memoryOnly={memoryOnly}
                          />
                        )}
                      </Zoom>
                      {words}
                    </>
                  )}
                </View>
              );
            })}
          </PagerView>
        </Animated.View>
      </GestureDetector>
      <ViewerControls shown={attachments[at]} said={said(at)} note={note} onClose={onClose} />
      {/* It stays where it is while the pages turn; `Words` keep its room. */}
      {several && (
        <View
          pointerEvents="none"
          className="absolute inset-x-0 bottom-0 items-center"
          style={{ paddingBottom: insets.bottom + WORDS_ABOVE }}
        >
          <Text testID="media-viewer-position" className="font-black text-white">
            {at + 1} / {attachments.length}
          </Text>
        </View>
      )}
    </View>
  );
}

const WORDS_ABOVE = 16;

/**
 * Who sent it and with which words, and under them the room of its place among the others: over a photo on a shade,
 * under a film on the black, clear of the player's controls.
 */
function Words({
  text,
  several,
  over,
}: {
  text: string | undefined;
  several: boolean;
  over: boolean;
}) {
  const insets = useScreenInsets();
  if (!text && !several) return over ? null : <View style={{ height: insets.bottom }} />;
  return (
    <View
      pointerEvents="none"
      className={`items-center gap-2 px-4 ${over ? "absolute inset-x-0 bottom-0" : ""}`}
      style={{
        paddingTop: over ? SCRIM_FADE : WORDS_ABOVE,
        paddingBottom: insets.bottom + WORDS_ABOVE,
      }}
    >
      {over && <Scrim from="bottom" />}
      {text && (
        <Text
          testID="media-viewer-caption"
          numberOfLines={3}
          className="text-center text-base text-white"
        >
          {text}
        </Text>
      )}
      {several && (
        <Text accessible={false} className="font-black opacity-0">
          0
        </Text>
      )}
    </View>
  );
}

/** A photo in its page: enlarged and moved about; tapped at its side, or flung or dragged on past its edge, the next comes. */
function Zoom({
  current,
  onEnlarged,
  onStep,
  children,
}: {
  current: boolean;
  onEnlarged(enlarged: boolean): void;
  onStep(by: number): void;
  children: ReactNode;
}) {
  const { width } = useLayout();
  const zoom = useRef<ResumableZoomRefType>(null);
  const [large, setLarge] = useState(false);
  const isLarge = useSharedValue(false);
  const past = useSharedValue(0);
  const say = (now: boolean) => {
    setLarge(now);
    onEnlarged(now);
  };
  // Come back to, it is as it was first seen.
  useEffect(() => {
    if (!current) zoom.current?.reset(false);
  }, [current]);
  return (
    <ResumableZoom
      ref={zoom}
      extendGestures
      // As it is, a sideways drag is the pager's and one down closes the viewer.
      panEnabled={large}
      onUpdate={({ scale }) => {
        "worklet";
        const now = scale > 1.01;
        if (now === isLarge.value) return;
        isLarge.value = now;
        scheduleOnRN(say, now);
      }}
      onTap={({ x }) => {
        if (large) return;
        if (x <= EDGE) onStep(-1);
        else if (x >= width - EDGE) onStep(1);
      }}
      onPanStart={() => {
        past.value = 0;
      }}
      onOverPanning={(x) => {
        "worklet";
        past.value = x;
      }}
      onPanEnd={() => {
        if (Math.abs(past.value) > PAST_THE_EDGE) onStep(past.value > 0 ? -1 : 1);
      }}
      onSwipe={(direction) => {
        "worklet";
        if (direction === "left") scheduleOnRN(onStep, 1);
        if (direction === "right") scheduleOnRN(onStep, -1);
      }}
    >
      {children}
    </ResumableZoom>
  );
}

/** The address the viewer shows a photo from. */
export const viewerPicture = (attachment: media.Attachment): string =>
  pictureUrl(attachment.image, 480) ?? absolute(attachment.url);

/**
 * One photo of the viewer, in a box of its own shape (it is enlarged and moved within the box): the stored size, or
 * the picture's once it has loaded.
 */
export function ViewerPhoto({
  attachment,
  mine,
  memoryOnly,
}: {
  attachment: media.Attachment;
  mine: boolean;
  memoryOnly: boolean;
}) {
  const { height } = useWindowDimensions();
  const window = { width: useLayout().width, height };
  const stored = attachment.image;
  const [ratio, setRatio] = useState(
    stored && stored.width > 0 && stored.height > 0 ? stored.width / stored.height : undefined,
  );
  const box = ratio ? fitContainer(ratio, window) : window;
  return (
    <OwnPicture
      image={stored}
      mine={mine}
      checked={
        <View style={box}>
          <BeingChecked wide onDark />
        </View>
      }
      source={viewerPicture(attachment)}
      cachePolicy={memoryOnly ? "memory" : undefined}
      contentFit="contain"
      style={box}
      onLoad={({ source }) => {
        if (!ratio && source.width > 0 && source.height > 0) setRatio(source.width / source.height);
      }}
    />
  );
}

/** Where a film stands, clear of the navigation bar and of the words under it: the player's own controls would lie there. */
function FilmRoom({ words, children }: { words: ReactNode; children: ReactNode }) {
  const { left, right } = useScreenInsets();
  return (
    <View testID="film" className="flex-1" style={{ paddingLeft: left, paddingRight: right }}>
      <View className="flex-1">{children}</View>
      {words}
    </View>
  );
}

/** An attached film, from the stream, the file, or the copy still on the phone; one that has none yet is its picture. */
function AttachedFilm({
  attachment,
  current,
  mine,
  memoryOnly,
  onPlaying,
}: {
  attachment: media.Attachment;
  current: boolean;
  mine: boolean;
  memoryOnly: boolean;
  onPlaying?(): void;
}) {
  const { video } = attachment;
  const source = video?.hlsUrl || video?.mp4Url || attachment.url;
  const poster = video?.poster && (
    <OwnPicture
      image={video.poster}
      mine={mine}
      checked={<BeingChecked wide onDark />}
      source={pictureUrl(video.poster, 480) ?? absolute(video.poster.url)}
      cachePolicy={memoryOnly ? "memory" : undefined}
      contentFit="contain"
      style={StyleSheet.absoluteFill}
    />
  );
  // One player at a time: its neighbours are their pictures.
  if (!current || !source) return <>{poster}</>;
  return <Film source={absolute(source)} video={video} poster={poster} onPlaying={onPlaying} />;
}

/** A film that plays, with the player's own controls; its picture stands there until it has its first. */
export function Film({
  source,
  video,
  poster,
  onPlaying,
}: {
  source: string;
  /** What is known of it: its size picks the quality. */
  video?: media.VideoInfo;
  poster?: ReactNode;
  onPlaying?(): void;
}) {
  const [drawn, setDrawn] = useState(false);
  const player = useVideoPlayer(source, (created) => {
    created.bufferOptions = RECORDED_BUFFER;
    created.play();
  });
  useRenditionLimit(player, video);
  return (
    <>
      <VideoView
        testID="film-player"
        player={player}
        style={{ flex: 1 }}
        nativeControls
        contentFit="contain"
        onFirstFrameRender={() => setDrawn(true)}
      />
      {!drawn && poster && (
        <View pointerEvents="none" className="absolute inset-0">
          {poster}
        </View>
      )}
      {onPlaying && <Loaded player={player} onLoaded={onPlaying} />}
    </>
  );
}

function Loaded({ player, onLoaded }: { player: VideoPlayer; onLoaded(): void }) {
  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "readyToPlay") onLoaded();
  });
  return null;
}
