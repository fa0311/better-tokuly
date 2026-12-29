import { useLocalSearchParams } from "expo-router";
import { BannerPage } from "#/components/screen-header";
import { CommunityScreen } from "#/features/community/community-screen";

export default function Community() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  return (
    <BannerPage>
      <CommunityScreen key={handle} handle={handle} />
    </BannerPage>
  );
}
