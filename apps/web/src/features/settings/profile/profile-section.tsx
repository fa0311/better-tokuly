import { UnsavedForms } from "#/components/leave-guard";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { ProfileBookGroups } from "../profile-book/profile-book-section";
import { SettingsPage } from "../shell/settings-page";
import { ProfileForm } from "./profile-form";
import { ProfileImages } from "./profile-images";
import { StatusCard } from "./status-card";

/**
 * The one profile editor, reached from プロフィールを編集: everything other
 * people see about you (pictures, status, name, handle, bio), then the プロフ帳.
 */
export function ProfileSection() {
  const { t } = useTranslation("settings");
  const me = useMe();
  if (!me?.user) return null;
  return (
    <SettingsPage title={t("sections.profile.title")}>
      <ProfileImages me={me} />
      <StatusCard me={me} />
      <UnsavedForms>
        <ProfileForm me={me} />
        <ProfileBookGroups />
      </UnsavedForms>
    </SettingsPage>
  );
}
