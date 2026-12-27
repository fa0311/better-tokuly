import { Image } from "expo-image";
import { useVideoPlayer, type VideoThumbnail } from "expo-video";
import { Film } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { RECORDED_BUFFER } from "#/lib/playback";

/** The width a still is made in, in pixels: a tile's, on the densest phones. */
const STILL_WIDTH = 480;

/** A video on the device as its first picture: what a composer shows of one picked. */
export function VideoStill({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (created) => {
    created.bufferOptions = RECORDED_BUFFER;
  });
  const [still, setStill] = useState<VideoThumbnail | null>(null);
  useEffect(() => {
    let gone = false;
    player.generateThumbnailsAsync(0, { maxWidth: STILL_WIDTH }).then(
      ([first]) => {
        if (!gone && first) setStill(first);
      },
      // A video the phone cannot decode has no picture; the server says whether it can be sent.
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [player]);
  return (
    <View testID="video-still" className="size-full bg-ink">
      {still ? (
        <Image source={still} contentFit="cover" style={{ width: "100%", height: "100%" }} />
      ) : null}
      <View className="absolute bottom-1 left-1 rounded-full bg-black/60 p-1">
        <Film color="#ffffff" size={12} />
      </View>
    </View>
  );
}
