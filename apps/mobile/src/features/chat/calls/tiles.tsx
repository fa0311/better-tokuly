import { VideoView } from "@livekit/react-native";
import { type CallTile, mainTile } from "@tokuly/core/chat";
import type { Track, VideoTrack } from "livekit-client";
import { MicOff, MonitorUp } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { UserFace } from "#/components/identity";
import { useTheme } from "#/lib/theme";

export type Tile = CallTile<Track>;
export type CallView = "speaker" | "grid";

/** Two of them have one large and one small, and nothing to choose. */
export const canGrid = (tiles: readonly Tile[]): boolean => tiles.length > 2;

/**
 * Everybody in the call, as on the web: one large (a shared screen, or whoever talks) with the
 * rest in a strip over it, or all of them alike in a grid.
 */
export function Stage({ tiles, view }: { tiles: Tile[]; view: CallView }) {
  if (view === "grid" && canGrid(tiles))
    return (
      <View testID="call-grid" className="flex-1 gap-2">
        {rowsOf(tiles).map((row) => (
          <View key={row[0]?.key} className="flex-1 flex-row gap-2">
            {row.map((tile) => (
              <TileView key={tile.key} tile={tile} className="flex-1" />
            ))}
          </View>
        ))}
      </View>
    );
  const main = mainTile(tiles);
  const strip = tiles.filter((tile) => tile !== main);
  return (
    <View testID="call-speaker" className="flex-1">
      {main && <TileView key={main.key} tile={main} large className="flex-1" />}
      {strip.length > 0 && (
        <View className="absolute right-3 bottom-3 max-w-full pl-3">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2"
          >
            {strip.map((tile) => (
              <TileView
                key={tile.key}
                tile={tile}
                over
                className="h-36 w-24 border-2 border-white/30"
              />
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

/** Two beside each other; the last alone when they are odd in number. */
function rowsOf(tiles: Tile[]): Tile[][] {
  const rows: Tile[][] = [];
  for (let at = 0; at < tiles.length; at += 2) rows.push(tiles.slice(at, at + 2));
  return rows;
}

function TileView({
  tile,
  large = false,
  over = false,
  className,
}: {
  tile: Tile;
  large?: boolean;
  /** Lies over another picture. */
  over?: boolean;
  className: string;
}) {
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const { video, local, screen, waiting } = tile;
  // One's own screen drawn inside itself would repeat without end: words say it is shared.
  const own = local && screen;
  const name = screen ? t("call.screenOf", { name: tile.name }) : local ? t("call.you") : tile.name;
  return (
    <View
      testID={
        // Which camera is in use, for the end-to-end flows: the picture itself says nothing to them.
        local && !screen && video
          ? tile.mirrored
            ? "call-self-front"
            : "call-self-back"
          : `call-tile-${tile.key}`
      }
      className={`items-center justify-center overflow-hidden rounded-3xl ${over ? "bg-[#2d274c]" : "bg-white/10"} ${waiting ? "opacity-60" : ""} ${className}`}
    >
      {own ? (
        <View className="items-center gap-3 px-3">
          <MonitorUp size={large ? 56 : 28} color="#ffffff" />
          {!over && (
            <Text className="text-center text-base font-black text-white">
              {tm("chat.call.sharing")}
            </Text>
          )}
        </View>
      ) : video ? (
        <VideoView
          key={video.sid}
          videoTrack={video as VideoTrack}
          objectFit={screen ? "contain" : "cover"}
          mirror={tile.mirrored}
          zOrder={over ? 1 : 0}
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
        />
      ) : (
        tile.user && <UserFace link={false} user={tile.user} size={over ? "md" : "xl"} />
      )}
      {/* Over the picture: a border of the tile itself would lie under it. */}
      {tile.speaking && (
        <View pointerEvents="none" className="absolute inset-0 rounded-3xl border-4 border-lime" />
      )}
      <View className="absolute bottom-2 left-2 max-w-[85%] flex-row items-center gap-1 rounded-full bg-black/55 px-2.5 py-1">
        {!tile.micOn && !waiting && !screen && <MicOff size={14} color={colors.live} />}
        <Text numberOfLines={1} className="shrink text-xs font-bold text-white">
          {waiting ? `${name} · ${t("call.ringing")}` : name}
        </Text>
      </View>
    </View>
  );
}
