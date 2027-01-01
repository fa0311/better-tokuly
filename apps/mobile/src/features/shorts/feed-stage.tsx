import { type ComponentProps, useRef } from "react";
import { type HostInstance, View } from "react-native";
import { DarkStage } from "#/components/stage";
import { useKeepsFoot, usePlays } from "#/components/stands-on-top";

/** The dark stage of a swipe feed. At its foot stands what a short is and whose. */
export function FeedStage({ children, ...stage }: ComponentProps<typeof DarkStage>) {
  usePlays();
  const feed = useRef<HostInstance>(null);
  const keepsFoot = useKeepsFoot(feed);
  return (
    <DarkStage {...stage}>
      <View ref={feed} collapsable={false} onLayout={keepsFoot} className="flex-1">
        {children}
      </View>
    </DarkStage>
  );
}
