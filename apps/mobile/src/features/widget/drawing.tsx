"use no memo"; // The library calls these as plain functions: the compiler's hooks have no component here.
import { compactAge } from "@tokuly/core/format";
import { placeText } from "@tokuly/core/map";
import { type Colors, colors, radius } from "@tokuly/core/tokens";
import type { ReactElement } from "react";
import type { ColorProp, ImageWidgetSource, WidgetInfo } from "react-native-android-widget";
import { faceRadius, initialColors, initialOf } from "#/components/identity/tint";
import i18n from "#/lib/i18n";
import { homeWidgets } from "#/platform/home-widget";
import { FACE, GROWS, MOST, type ShownFriend, type Snapshot } from "./snapshot";

/** The widget's own box (dp) and the size the person reads text at. */
export type Box = Pick<WidgetInfo, "width" | "height"> & {
  screenInfo: Pick<WidgetInfo["screenInfo"], "fontScale">;
};

interface Drawn {
  box: Box;
  snapshot: Snapshot | null;
  signedOut: boolean;
  /** The address of a kept face, `null` while it is not here. */
  face(name: string): string | null;
  now: number;
}

const GAP = 8;
const NAME = 14;
const SMALL = 12;
/** A message is not drawn smaller than this: what still does not fit is cut. */
const SMALLEST = 9;
/** A line of text with the room above and below its letters, by its size: Japanese needs the most. */
const LINE = 1.45;
const TWO_LINES = (NAME + SMALL) * LINE;
/** The least a name and a time beside each other take, at the normal text size. */
const TEXT_WIDTH = 80;
/** The width a row fills well at its normal size: only a wider box draws it larger. */
const ROW_WIDTH = 240;

/**
 * What fits: how large text is, how many friends, and whether the heading does. Text follows the
 * size the person chose as far as one friend still fits whole, and a box with room to spare below
 * all of them draws them larger. It hangs on the box and on how many friends there are, never on
 * their words, so a refresh moves nothing.
 */
export function layoutOf(box: Box, friends: number) {
  const { width, height, screenInfo } = box;
  const pad = height < 72 ? 6 : height < 110 ? 12 : 16;
  const room = height - 2 * pad;
  const { fontScale } = screenInfo;
  const all = SMALL * LINE * fontScale + MOST * (Math.max(FACE, TWO_LINES * fontScale) + GAP);
  const grown = Math.max(1, Math.min(GROWS, room / all, (width - 2 * pad) / ROW_WIDTH));
  const face = Math.min(FACE * grown, room);
  const scale = Math.min(
    fontScale * grown,
    room / TWO_LINES,
    (width - 2 * pad - face - GAP) / TEXT_WIDTH,
  );
  const row = Math.max(face, TWO_LINES * scale);
  const fit = Math.max(1, Math.floor((room + GAP) / (row + GAP)));
  const rows = Math.min(fit, friends);
  const line = SMALL * LINE * scale;
  const heading = room - rows * (row + GAP) >= line ? line : null;
  return {
    pad,
    face,
    scale,
    row,
    rows,
    heading,
    /** The heading stays at the top of a box with room for everybody; else all of it is centred. */
    top: heading !== null && fit >= MOST,
  };
}

/** The line in place of friends, when there is nobody to show. */
export function messageOf(snapshot: Snapshot | null, signedOut: boolean): string | null {
  if (signedOut) return i18n.t("mobile:widget.signedOut");
  if (!snapshot) return i18n.t("mobile:widget.waiting");
  if (!snapshot.sharing) return i18n.t("mobile:widget.sharingOff");
  return snapshot.friends.length === 0 ? i18n.t("mobile:widget.nobody") : null;
}

/** About how wide text is, in its own size: Latin letters take half of what Japanese ones do. */
const ems = (text: string) =>
  [...text].reduce((sum, letter) => sum + (letter < "\u2000" ? 0.55 : 1), 0);

/** The size a message is read whole at, up to the one the person chose, and how many lines it may take. */
export function messageFit({ width, height, screenInfo }: Box, pad: number, message: string) {
  const room = height - 2 * pad;
  // A line seldom fills to its end: words move to the next one whole.
  const across = (width - 2 * pad) * 0.85;
  const linesAt = (size: number) => Math.max(1, Math.floor(room / (size * LINE)));
  let fontSize = NAME * screenInfo.fontScale;
  while (fontSize > SMALLEST && (ems(message) * fontSize) / across > linesAt(fontSize))
    fontSize -= 0.5;
  return { fontSize, lines: linesAt(fontSize) };
}

/** Where a friend is, as the map says it: the place, and that it is an area or that they paused. */
export function whereOf(friend: ShownFriend): string {
  const t = (key: string) => i18n.t(key, { ns: "map" });
  const note = friend.paused ? t("pin.paused") : friend.blurred ? t("pin.around") : "";
  return [placeText(friend.place, t, i18n.language) || t("friend.somewhere"), note]
    .filter(Boolean)
    .join(" · ");
}

const open = (uri: string) => ({ clickAction: "OPEN_URI", clickActionData: { uri } });
/** The app's links, as a tap on a notification or the web's 「アプリで開く」 takes them. */
const MAP = "tokuly://map";
const friendOnMap = (id: string) => `${MAP}?friend=${encodeURIComponent(id)}`;

/** The widget in both themes: the launcher shows the one of the phone's setting. */
export function drawWidget(drawn: Drawn): { light: ReactElement; dark: ReactElement } {
  return {
    light: <FriendsWidget {...drawn} palette={colors.light} />,
    dark: <FriendsWidget {...drawn} palette={colors.dark} />,
  };
}

const paint = (hex: string) => hex as ColorProp;

function FriendsWidget({
  box,
  snapshot,
  signedOut,
  face,
  now,
  palette,
}: Drawn & { palette: Colors }) {
  // Drawn by the library alone (`./widget.ts`).
  const { FlexWidget, TextWidget } = homeWidgets!;
  const message = messageOf(snapshot, signedOut);
  const friends = (!message && snapshot?.friends) || [];
  const { pad, scale, heading, rows, top, ...sizes } = layoutOf(box, Math.max(1, friends.length));
  const said = message ? messageFit(box, pad, message) : null;
  const small = { fontSize: SMALL * scale, color: paint(palette["ink-soft"]) };
  return (
    <FlexWidget
      {...open(MAP)}
      accessibilityLabel={message ?? i18n.t("mobile:widget.description")}
      style={{
        width: "match_parent",
        height: "match_parent",
        padding: pad,
        flexDirection: "column",
        justifyContent: top ? "flex-start" : "center",
        backgroundColor: paint(palette.surface),
        borderRadius: radius.card,
      }}
    >
      {message && said && (
        <FlexWidget
          style={{
            width: "match_parent",
            height: "match_parent",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TextWidget
            text={message}
            maxLines={said.lines}
            truncate="END"
            allowFontScaling={false}
            style={{ ...small, fontSize: said.fontSize, textAlign: "center" }}
          />
        </FlexWidget>
      )}
      {!message && heading && (
        <FlexWidget
          style={{
            width: "match_parent",
            height: heading,
            marginBottom: GAP,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Line text={i18n.t("mobile:widget.title")} style={{ ...small, fontWeight: "bold" }} />
          <TextWidget
            text={i18n.t("mobile:widget.asOf", { time: clock(now) })}
            maxLines={1}
            allowFontScaling={false}
            style={{ ...small, marginLeft: GAP }}
          />
        </FlexWidget>
      )}
      {friends.slice(0, rows).map((friend, index) => (
        <FriendRow
          key={friend.id}
          friend={friend}
          picture={friend.face ? face(friend.face) : null}
          now={now}
          scale={scale}
          size={sizes.face}
          height={sizes.row}
          below={index < rows - 1 ? GAP : 0}
          palette={palette}
        />
      ))}
    </FlexWidget>
  );
}

function FriendRow({
  friend,
  picture,
  now,
  scale,
  size,
  height,
  below,
  palette,
}: {
  friend: ShownFriend;
  picture: string | null;
  now: number;
  scale: number;
  size: number;
  height: number;
  below: number;
  palette: Colors;
}) {
  const { FlexWidget, ImageWidget, TextWidget } = homeWidgets!;
  const where = whereOf(friend);
  const age = compactAge(i18n, friend.at, now);
  const initial = initialColors(friend.id, palette);
  return (
    <FlexWidget
      {...open(friendOnMap(friend.id))}
      accessibilityLabel={[friend.name, where, age].join(", ")}
      style={{
        width: "match_parent",
        height,
        marginBottom: below,
        flexDirection: "row",
        alignItems: "center",
        borderRadius: faceRadius(size),
      }}
    >
      {/* The same box with the picture as without: one that comes late moves nothing. */}
      <FlexWidget
        style={{
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: paint(picture ? palette["surface-2"] : initial.fill),
          borderRadius: faceRadius(size),
        }}
      >
        {picture ? (
          <ImageWidget
            // A file on the phone, which the library reads though its type leaves it out.
            image={picture as ImageWidgetSource}
            imageWidth={size}
            imageHeight={size}
            radius={faceRadius(size)}
          />
        ) : (
          <TextWidget
            text={initialOf(friend.name)}
            allowFontScaling={false}
            style={{ fontSize: size * 0.42, fontWeight: "900", color: paint(initial.ink) }}
          />
        )}
      </FlexWidget>
      <FlexWidget style={{ width: 0, flex: 1, marginLeft: GAP, flexDirection: "column" }}>
        <FlexWidget style={{ width: "match_parent", flexDirection: "row", alignItems: "center" }}>
          <Line
            text={friend.name}
            style={{ fontSize: NAME * scale, fontWeight: "bold", color: paint(palette.ink) }}
          />
          <TextWidget
            text={age}
            maxLines={1}
            allowFontScaling={false}
            style={{
              fontSize: SMALL * scale,
              color: paint(palette["ink-soft"]),
              marginLeft: GAP,
            }}
          />
        </FlexWidget>
        <TextWidget
          text={where}
          maxLines={1}
          truncate="END"
          allowFontScaling={false}
          style={{ fontSize: SMALL * scale, color: paint(palette["ink-soft"]) }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}

/** One line in the room that is left, cut with an ellipsis. */
function Line({
  text,
  style,
}: {
  text: string;
  style: { fontSize: number; fontWeight: "bold"; color: ColorProp };
}) {
  const { FlexWidget, TextWidget } = homeWidgets!;
  return (
    <FlexWidget style={{ width: 0, flex: 1 }}>
      <TextWidget text={text} maxLines={1} truncate="END" allowFontScaling={false} style={style} />
    </FlexWidget>
  );
}

const clock = (at: number) =>
  new Date(at).toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" });
