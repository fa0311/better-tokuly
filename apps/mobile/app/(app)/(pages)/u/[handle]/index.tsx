import { useLocalSearchParams } from "expo-router";
import { BannerPage } from "#/components/screen-header";
import { ProfileScreen } from "#/features/profile/profile-screen";

export default function Profile() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  return (
    <BannerPage>
      <ProfileScreen handle={handle} />
    </BannerPage>
  );
}
