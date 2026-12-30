import { useLocalSearchParams } from "expo-router";
import { BannerPage } from "#/components/screen-header";
import { CommunityScreen } from "#/features/community/community-screen";

export default function Community() {
  const { handle, channel } = useLocalSearchParams<{ handle: string; channel?: string }>();
  return (
    <BannerPage>
      <CommunityScreen key={`${handle}:${channel ?? ""}`} handle={handle} channel={channel} />
    </BannerPage>
  );
}
