import { useLocalSearchParams } from "expo-router";
import { BannerPage } from "#/components/screen-header";
import { ProfileScreen } from "#/features/profile/profile-screen";

export default function Profile() {
  const { handle, tab } = useLocalSearchParams<{ handle: string; tab?: string }>();
  return (
    <BannerPage>
      <ProfileScreen key={handle} handle={handle} tab={tab} />
    </BannerPage>
  );
}
