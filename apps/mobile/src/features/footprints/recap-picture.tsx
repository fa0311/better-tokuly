import type { geo } from "@tokuly/api";
import { cellArt } from "@tokuly/core/footprints/hexes";
import * as Sharing from "expo-sharing";
import { useRef } from "react";
import { View } from "react-native";
// `Text` is the drawing's own text element: nothing of React Native's is in a picture.
import Svg, { Defs, LinearGradient, Polygon, Rect, Stop, Text } from "react-native-svg";
import { type PictureHandle, pictureFile } from "#/components/picture-file";

const WIDTH = 1080;
const HEIGHT = 1350;

/** The picture's own colours, whatever theme the app is in. */
const COLOR = {
  brand: "#7c5cff",
  pink: "#ff5c9d",
  ink: "#17122b",
  lime: "#c6f24e",
  paper: "#ffffff",
};

/** What is written on the picture. */
export interface FootprintsPictureText {
  title: string;
  since: string;
  headline: string;
  facts: string[];
  by: string;
}

const ART = { top: 380, height: 480 };
const BOX = { top: ART.top + ART.height + 40, height: HEIGHT - (ART.top + ART.height + 40) - 150 };

/**
 * The report of new cells as a picture to post anywhere, as the web draws it: it is drawn unseen,
 * handed to the system's share sheet, and `onDone` says that it was (or why it was not). In a
 * module of its own, loaded when it is asked for: the shape of the cells brings h3-js.
 */
export function ShareFootprints({
  recap,
  text,
  onDone,
}: {
  recap: geo.GetRecapResponse;
  text: FootprintsPictureText;
  onDone(error?: unknown): void;
}) {
  const picture = useRef<PictureHandle>(null);
  const started = useRef(false);
  const share = async () => {
    if (started.current || !picture.current) return;
    started.current = true;
    try {
      const uri = await pictureFile(picture.current, "tokuly-footprints.png", {
        width: WIDTH,
        height: HEIGHT,
      });
      await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: text.title });
      onDone();
    } catch (error) {
      onDone(error);
    }
  };
  return (
    <View
      pointerEvents="none"
      className="absolute top-0 left-0 opacity-0"
      onLayout={() => void share()}
    >
      <Svg
        ref={picture as never}
        width={WIDTH / 10}
        height={HEIGHT / 10}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Defs>
          <LinearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={COLOR.brand} />
            <Stop offset="1" stopColor={COLOR.pink} />
          </LinearGradient>
        </Defs>
        <Rect width={WIDTH} height={HEIGHT} fill="url(#paper)" />
        <Text x={80} y={130} fontSize={44} fontWeight="900" fill={COLOR.paper}>
          {text.title}
        </Text>
        <Text x={80} y={182} fontSize={34} fontWeight="700" fill={COLOR.paper} opacity={0.85}>
          {text.since}
        </Text>
        <Text
          x={80}
          y={300}
          fontSize={text.headline.length > 14 ? 76 : 96}
          fontWeight="900"
          fill={COLOR.paper}
        >
          {text.headline}
        </Text>
        {cellArt(recap.newCells, WIDTH - 160, ART.height, 10).map((ring, index) => (
          <Polygon
            key={index}
            points={ring.map(([x, y]) => `${80 + x},${ART.top + y}`).join(" ")}
            fill={COLOR.lime}
            stroke={COLOR.ink}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        ))}
        {/* The facts on a white sticker, with its hard shadow. */}
        <Rect
          x={60}
          y={BOX.top + 12}
          width={WIDTH - 120}
          height={BOX.height}
          rx={48}
          fill={COLOR.ink}
        />
        <Rect
          x={60}
          y={BOX.top}
          width={WIDTH - 120}
          height={BOX.height}
          rx={48}
          fill={COLOR.paper}
          stroke={COLOR.ink}
          strokeWidth={6}
        />
        {text.facts.slice(0, Math.floor((BOX.height - 60) / 64)).map((line, index) => (
          <Text
            key={line}
            x={110}
            y={BOX.top + 80 + index * 64}
            fontSize={40}
            fontWeight="800"
            fill={COLOR.ink}
          >
            {line}
          </Text>
        ))}
        <Text x={80} y={HEIGHT - 68} fontSize={48} fontWeight="900" fill={COLOR.paper}>
          Tokuly
        </Text>
        <Text
          x={WIDTH - 80}
          y={HEIGHT - 72}
          fontSize={34}
          fontWeight="700"
          fill={COLOR.paper}
          textAnchor="end"
        >
          {text.by}
        </Text>
        {/* The credit the place-name data asks for travels with the picture. */}
        <Text x={80} y={HEIGHT - 24} fontSize={22} fill={COLOR.paper} opacity={0.8}>
          Place names © GeoNames, CC BY 4.0
        </Text>
      </Svg>
    </View>
  );
}
