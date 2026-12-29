import { useLocalSearchParams } from "expo-router";
import { BannerPage } from "#/components/screen-header";
import { ChannelScreen } from "#/features/video/channel-screen";

export default function Channel() {
  const { handle, tab } = useLocalSearchParams<{ handle: string; tab?: string }>();
  return (
    <BannerPage>
      <ChannelScreen key={handle} handle={handle} tab={tab} />
    </BannerPage>
  );
}
