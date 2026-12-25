import { GeoJSONSource, Layer } from "@maplibre/maplibre-react-native";
import { glowData, glowLayers, hotSpots } from "@tokuly/core/happenings";
import { type ComponentProps, memo } from "react";
import { useTheme } from "#/lib/theme";
import { useHappenings, useShown } from "./store";

/**
 * A warm light on the ground where much is happening (`hotSpots`), below the pins. It is the one
 * thing of the layer the engine draws: it names nobody, and may go a moment after what made it.
 */
export function Glow() {
  const calm = useHappenings((state) => state.calm);
  const shown = useShown();
  return <Light told={JSON.stringify(calm ? [] : hotSpots(shown))} />;
}

/** Given to the engine again only when a spot changed, not with every pin that moves. */
const Light = memo(function Light({ told }: { told: string }) {
  const { colors } = useTheme();
  return (
    <GeoJSONSource id="happening-glow" data={glowData(JSON.parse(told))}>
      {glowLayers("happening-glow", colors).map((layer) => (
        <Layer key={layer.id} {...(layer as ComponentProps<typeof Layer>)} />
      ))}
    </GeoJSONSource>
  );
});
