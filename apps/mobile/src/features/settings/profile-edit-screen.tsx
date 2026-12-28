import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { identity, media } from "@tokuly/api";
import { graphemes } from "@tokuly/core/format";
import { profileKeys } from "@tokuly/core/profile";
import {
  BIO_MAX,
  bioRule,
  displayNameRule,
  PROFILE_FIELD_OF_REASON,
  schoolNameRule,
} from "@tokuly/core/profile/rules";
import { PICTURE_SAID } from "@tokuly/core/settings";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ChevronRight, NotebookPen } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { BeingChecked, OwnFace, UploadVeil } from "#/components/being-checked";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { showRefusal, useAppForm } from "#/components/form";
import { NotRead, Page, Row, Section } from "#/components/page";
import { Field } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import type { LocalMedia } from "#/features/media/posts";
import { uploadPicked } from "#/features/media/upload";
import { useUploadState } from "#/features/media/upload-stage";
import {
  type Account,
  AccountChanged,
  currentAccount,
  ensureActive,
  isActive,
} from "#/features/session/account";
import { HandleField, useHandleValidators } from "#/features/session/handle-field";
import { useMe } from "#/features/session/store";
import { profileClient } from "#/lib/api";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useOwnPicture } from "#/lib/withheld";
import { AVATAR_FRAME, BANNER_FRAME, fitToFrame } from "./profile-image";
import { StatusSection } from "./status-section";

/**
 * Puts the account the server answered with into the session, while it is
 * still the active one; `false` once another took over (nothing is shown then).
 */
function adopt(account: Account, me: identity.Me | undefined): boolean {
  if (!isActive(account)) return false;
  if (me) account.api.session.updateMe(me);
  return true;
}

const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);

/**
 * Everything other people see about the account, as on the web: the avatar
 * and banner (cropped by the system picker, scaled down as on the web), ひとこと, the name, handle,
 * bio and school, and the way to the プロフ帳.
 */
export function ProfileEditScreen() {
  const { t } = useTranslation("profileBook");
  const { colors } = useTheme();
  const me = useMe();
  if (!me?.user) return null;
  return (
    <Page testID="profile-edit">
      <ProfileImages me={me} />
      <StatusSection me={me} />
      <ProfileForm me={me} />
      <Section>
        <Row
          testID="profile-book-open"
          leading={<NotebookPen size={20} color={colors.ink} />}
          title={t("title")}
          note={t("about.lead")}
          onPress={() => router.push("/settings/profile-book")}
        />
      </Section>
    </Page>
  );
}

type Slot = "avatar" | "banner";

/** The avatar and banner with change / remove: the profile settings and the first run. */
export function ProfileImages({ me }: { me: identity.Me }) {
  const { t } = useTranslation(["settings", "mobile", "common"]);
  const query = useQueryClient();
  const upload = useUploadState();
  const change = useMutation({
    mutationFn: async ({
      slot,
      remove,
      image,
      account,
    }: {
      slot: Slot;
      remove?: boolean;
      /** The picture, from the add-media sheet, chosen as `account`. */
      image?: LocalMedia;
      account: Account;
    }) => {
      let assetId = "";
      if (remove) upload.process();
      else {
        const report = upload.begin();
        if (!image) return null;
        const file = await fitToFrame(image, slot === "avatar" ? AVATAR_FRAME : BANNER_FRAME);
        ensureActive(account);
        const asset = await uploadPicked(
          account,
          slot === "avatar" ? media.AssetPurpose.AVATAR : media.AssetPurpose.BANNER,
          file,
          report,
        );
        assetId = asset.id;
      }
      const response = await account.api
        .service(identity.AccountService)
        .updateProfile(slot === "avatar" ? { avatarAssetId: assetId } : { bannerAssetId: assetId });
      if (!adopt(account, response.me)) return null;
      return PICTURE_SAID[slot][remove ? "removed" : "changed"];
    },
    onSuccess: (said) => {
      if (!said) return;
      void query.invalidateQueries({ queryKey: profileKeys.profiles });
      say(SETTINGS_ANSWERS, said);
    },
    onError: (error) => {
      // Picked as an account that has been switched away from: nothing to say to the next one.
      if (error instanceof AccountChanged) return;
      toast.error(errorMessage(error, { namespace: "settings" }));
    },
  });
  // The picture comes through the add-media sheet and its editor, cut to the slot's frame there.
  const addAvatar = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: AVATAR_FRAME.aspect, facing: "front" },
    onAdd: ([image], account) => change.mutate({ slot: "avatar", image, account }),
  });
  const addBanner = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: BANNER_FRAME.aspect },
    onAdd: ([image], account) => change.mutate({ slot: "banner", image, account }),
  });
  const confirmRemove = (slot: Slot) =>
    void confirm({
      title: t(`settings:profile.${slot}.removeTitle`),
      description: t(`settings:profile.${slot}.removeBody`),
      confirmLabel: t("settings:profile.removeConfirm"),
      danger: true,
      onConfirm: () => {
        const account = currentAccount();
        if (account) change.mutate({ slot, remove: true, account });
      },
    });
  const banner = me.banner?.url;
  const bannerPicture = useOwnPicture(me.banner, true);
  const uploading = change.isPending ? change.variables.slot : undefined;
  return (
    <View className="overflow-hidden rounded-card bg-surface">
      <View className="aspect-[3/1] bg-brand-soft">
        {banner && !bannerPicture.withheld && (
          <Image
            testID="banner-preview"
            source={{ uri: absolute(banner) }}
            onError={bannerPicture.onError}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        )}
        {uploading === "banner" ? (
          <UploadVeil {...upload.state} />
        ) : (
          bannerPicture.withheld && <BeingChecked />
        )}
      </View>
      <View className="-mt-8 px-4">
        <OwnFace
          link={false}
          user={me.user}
          size="xl"
          outlined
          over={uploading === "avatar" ? <UploadVeil {...upload.state} /> : undefined}
        />
      </View>
      <View className="flex-row flex-wrap gap-2 p-4">
        <Button
          testID="profile-avatar-change"
          size="sm"
          variant="secondary"
          disabled={change.isPending}
          onPress={addAvatar.open}
        >
          {t("settings:profile.avatar.change")}
        </Button>
        <Button
          testID="profile-banner-change"
          size="sm"
          variant="secondary"
          disabled={change.isPending}
          onPress={addBanner.open}
        >
          {t("settings:profile.banner.change")}
        </Button>
        {me.user?.avatar?.url ? (
          <Button
            size="sm"
            variant="ghost"
            disabled={change.isPending}
            onPress={() => confirmRemove("avatar")}
          >
            {t("settings:profile.avatar.remove")}
          </Button>
        ) : null}
        {banner ? (
          <Button
            size="sm"
            variant="ghost"
            disabled={change.isPending}
            onPress={() => confirmRemove("banner")}
          >
            {t("settings:profile.banner.remove")}
          </Button>
        ) : null}
      </View>
      {addAvatar.node}
      {addBanner.node}
    </View>
  );
}

/** What is typed in the form of the profile. */
interface ProfileValues {
  displayName: string;
  handle: string;
  bio: string;
  schoolName: string;
}

/** What differs from the saved profile, trimmed as the server stores it. */
function changesOf(
  value: ProfileValues,
  me: identity.Me,
  savedSchool: string,
  schoolEdited: boolean,
): Partial<ProfileValues> {
  const differs = (text: string, saved: string) => (text !== saved ? text : undefined);
  return {
    displayName: differs(value.displayName.trim(), me.user?.displayName ?? ""),
    handle: differs(value.handle, me.user?.handle ?? ""),
    bio: differs(value.bio.trim(), me.bio),
    schoolName: schoolEdited ? differs(value.schoolName.trim(), savedSchool) : undefined,
  };
}

/** Name, handle, bio and school: the text on the profile. */
function ProfileForm({ me }: { me: identity.Me }) {
  const { t, i18n } = useTranslation(["settings", "common"]);
  const { colors } = useTheme();
  const query = useQueryClient();
  const user = me.user;
  const currentHandle = user?.handle ?? "";

  // The school is not part of the account message; the profile carries it.
  const profile = useQuery({
    queryKey: profileKeys.profile(currentHandle),
    queryFn: () => profileClient().getProfile({ by: { case: "handle", value: currentHandle } }),
    enabled: currentHandle !== "",
  });
  const savedSchool = profile.data?.profile?.schoolName ?? "";
  const handle = useHandleValidators(currentHandle);

  const save = useMutation({
    mutationFn: async (changes: Partial<ProfileValues>) => {
      const account = currentAccount();
      if (!account) return undefined;
      const response = await account.api.service(identity.AccountService).updateProfile(changes);
      return adopt(account, response.me) ? response.me : undefined;
    },
    onSuccess: (saved, changes) => {
      if (!saved) return;
      // Show what the server stored (it trims); the form starts clean from there.
      form.reset({
        displayName: saved.user?.displayName ?? "",
        handle: saved.user?.handle ?? "",
        bio: saved.bio,
        schoolName: changes.schoolName ?? savedSchool,
      });
      void query.invalidateQueries({ queryKey: profileKeys.profiles });
      say(SETTINGS_ANSWERS, "profile.saved");
    },
  });
  const form = useAppForm({
    defaultValues: {
      displayName: user?.displayName ?? "",
      handle: currentHandle,
      bio: me.bio,
      // Until the profile arrives; an untouched form takes the saved one then.
      schoolName: savedSchool,
    },
    onSubmit: async ({ value, formApi }) => {
      // The school counts as changed only once edited: it may have arrived after the form was touched.
      const schoolEdited = formApi.getFieldMeta("schoolName")?.isDirty === true;
      try {
        await save.mutateAsync(changesOf(value, me, savedSchool, schoolEdited));
      } catch (error) {
        showRefusal(formApi, error, PROFILE_FIELD_OF_REASON, "settings");
      }
    },
  });
  const changed = useStore(form.store, ({ values, fieldMeta }) =>
    Object.values(changesOf(values, me, savedSchool, fieldMeta.schoolName?.isDirty === true)).some(
      (value) => value !== undefined,
    ),
  );
  const bio = useStore(form.store, ({ values }) => graphemes(values.bio.trim()).length);
  const birthdateText = me.birthdate
    ? new Date(`${me.birthdate}T00:00:00`).toLocaleDateString(i18n.language, { dateStyle: "long" })
    : "";

  return (
    <Section title={t("settings:profile.about.title")}>
      <form.AppForm>
        <View className="gap-4 p-4">
          <form.AppField name="displayName" validators={{ onChange: displayNameRule }}>
            {(field) => (
              <field.TextField
                live
                namespace="settings"
                testID="profile-display-name"
                label={t("settings:profile.displayName.label")}
                hint={t("settings:profile.displayName.hint")}
                autoComplete="nickname"
              />
            )}
          </form.AppField>
          <form.AppField name="handle" validators={handle.validators}>
            {() => (
              <HandleField
                testID="profile-handle"
                label={t("settings:profile.handle.label")}
                hint={t("settings:profile.handle.hint")}
                availableHint={t("settings:profile.handle.available")}
                available={handle.available}
              />
            )}
          </form.AppField>
          <form.AppField name="bio" validators={{ onChange: bioRule }}>
            {(field) => (
              <field.TextField
                live
                namespace="settings"
                testID="profile-bio"
                label={t("settings:profile.bio.label")}
                placeholder={t("settings:profile.bio.placeholder")}
                hint={`${bio} / ${BIO_MAX}`}
                multiline
              />
            )}
          </form.AppField>
          <form.AppField name="schoolName" validators={{ onChange: schoolNameRule }}>
            {(field) =>
              profile.isLoadingError ? (
                <NotRead compact query={profile} />
              ) : (
                <field.TextField
                  live
                  namespace="settings"
                  testID="profile-school"
                  label={t("settings:profile.school.label")}
                  placeholder={t("settings:profile.school.placeholder")}
                  hint={t("settings:profile.school.hint")}
                  editable={!profile.isPending}
                />
              )
            }
          </form.AppField>
          {birthdateText && (
            <Field
              label={t("settings:profile.birthdate.label")}
              hint={t("settings:profile.birthdate.hint")}
            >
              <Pressable
                testID="profile-birthdate"
                accessibilityRole="link"
                accessibilityLabel={t("settings:birthdate.change.title")}
                accessibilityValue={{ text: birthdateText }}
                onPress={() => router.push("/settings/birthdate")}
                className="min-h-12 flex-row items-center gap-3 rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
              >
                <Text className="flex-1 text-base text-ink">{birthdateText}</Text>
                <ChevronRight size={18} color={colors["ink-faint"]} />
              </Pressable>
            </Field>
          )}
          <form.SubmitButton testID="profile-save" disabled={!changed}>
            {t("common:actions.save")}
          </form.SubmitButton>
        </View>
      </form.AppForm>
    </Section>
  );
}
