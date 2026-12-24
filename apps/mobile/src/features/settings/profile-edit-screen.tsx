import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorReason, identity, media } from "@tokuly/api";
import { graphemes } from "@tokuly/core/format";
import { profileKeys } from "@tokuly/core/profile";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ChevronRight, NotebookPen } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { BeingChecked, OwnFace, UploadVeil } from "#/components/being-checked";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { Page, Row, Section } from "#/components/page";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import type { LocalMedia } from "#/features/media/posts";
import { useUploadState } from "#/features/media/upload-stage";
import {
  type Account,
  AccountChanged,
  currentAccount,
  ensureActive,
  isActive,
} from "#/features/session/account";
import { useHandleCheck } from "#/features/session/handle-check";
import { useMe } from "#/features/session/store";
import { profileClient } from "#/lib/api";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";
import { useOwnPicture } from "#/lib/withheld";
import { AVATAR_FRAME, BANNER_FRAME, fitToFrame } from "./profile-image";

const MAX_NAME = 40;
const MAX_BIO = 300;
const MAX_SCHOOL = 60;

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
 * and banner (cropped by the system picker, scaled down as on the web), the name, handle,
 * bio and school, and the way to the プロフ帳. The status stays on the web.
 */
export function ProfileEditScreen() {
  const { t } = useTranslation("profileBook");
  const { colors } = useTheme();
  const me = useMe();
  if (!me?.user) return null;
  return (
    <Page testID="profile-edit">
      <ProfileImages me={me} />
      <ProfileForm me={me} />
      <Section>
        <Row
          testID="profile-book-open"
          icon={<NotebookPen size={20} color={colors.ink} />}
          label={t("title")}
          hint={t("about.lead")}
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
        const asset = await uploadAndProcess(file, {
          purpose: slot === "avatar" ? media.AssetPurpose.AVATAR : media.AssetPurpose.BANNER,
          api: account.api,
          ...report,
        });
        assetId = asset.id;
      }
      const response = await account.api
        .service(identity.AccountService)
        .updateProfile(slot === "avatar" ? { avatarAssetId: assetId } : { bannerAssetId: assetId });
      if (!adopt(account, response.me)) return null;
      return remove ? t(`settings:profile.${slot}.removed`) : t(`settings:profile.${slot}.changed`);
    },
    onSuccess: (done) => {
      if (!done) return;
      void query.invalidateQueries({ queryKey: profileKeys.profiles });
      toast.success(done);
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

/** Which field an API reason belongs under. */
const FIELD_OF_REASON: Record<string, "displayName" | "handle" | "bio" | "school"> = {
  DISPLAY_NAME_INVALID: "displayName",
  HANDLE_INVALID: "handle",
  HANDLE_RESERVED: "handle",
  HANDLE_TAKEN: "handle",
  BIO_TOO_LONG: "bio",
  SCHOOL_NAME_INVALID: "school",
};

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

  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [handle, setHandle] = useState(currentHandle);
  const [bio, setBio] = useState(me.bio);
  // `null` until edited, because the saved value arrives after the form is shown.
  const [schoolDraft, setSchoolDraft] = useState<string | null>(null);
  const school = schoolDraft ?? savedSchool;
  const [fieldError, setFieldError] = useState<{ field: string; message: string } | null>(null);
  const handleCheck = useHandleCheck(handle, currentHandle);

  const changes = {
    displayName: displayName.trim() !== (user?.displayName ?? "") ? displayName.trim() : undefined,
    handle: handle !== currentHandle ? handle : undefined,
    bio: bio.trim() !== me.bio ? bio.trim() : undefined,
    schoolName:
      schoolDraft !== null && schoolDraft.trim() !== savedSchool ? schoolDraft.trim() : undefined,
  };
  const dirty = Object.values(changes).some((value) => value !== undefined);
  const lengths = {
    name: graphemes(displayName.trim()).length,
    bio: graphemes(bio.trim()).length,
    school: graphemes(school.trim()).length,
  };
  const invalid =
    lengths.name < 1 ||
    lengths.name > MAX_NAME ||
    lengths.bio > MAX_BIO ||
    lengths.school > MAX_SCHOOL ||
    handleCheck.status === "unavailable";

  const save = useMutation({
    mutationFn: async () => {
      const account = currentAccount();
      if (!account) return undefined;
      const response = await account.api.service(identity.AccountService).updateProfile(changes);
      return adopt(account, response.me) ? response.me : undefined;
    },
    onSuccess: (saved) => {
      if (!saved) return;
      // Show what the server stored (it trims), and stop treating the school as edited.
      setDisplayName(saved.user?.displayName ?? "");
      setHandle(saved.user?.handle ?? "");
      setBio(saved.bio);
      setSchoolDraft(null);
      setFieldError(null);
      void query.invalidateQueries({ queryKey: profileKeys.profiles });
      toast.success(t("settings:profile.saved"));
    },
    onError: (error) => {
      const field = FIELD_OF_REASON[errorReason(error) ?? ""];
      const message = errorMessage(error, { namespace: "settings" });
      if (field) setFieldError({ field, message });
      else toast(message);
    },
  });
  const errorFor = (field: string) =>
    fieldError?.field === field ? fieldError.message : undefined;

  const handleProblem =
    handleCheck.status === "unavailable"
      ? t(`settings:profile.handle.reasons.${handleCheck.reason}`, {
          defaultValue: t("settings:profile.handle.reasons.INVALID_FORMAT"),
        })
      : errorFor("handle");
  const birthdateText = me.birthdate
    ? new Date(`${me.birthdate}T00:00:00`).toLocaleDateString(i18n.language, { dateStyle: "long" })
    : "";

  return (
    <Section title={t("settings:profile.about.title")}>
      <View className="gap-4 p-4">
        <TextField
          testID="profile-display-name"
          label={t("settings:profile.displayName.label")}
          hint={t("settings:profile.displayName.hint")}
          error={
            lengths.name > MAX_NAME
              ? t("settings:profile.tooLong", { max: MAX_NAME })
              : errorFor("displayName")
          }
          value={displayName}
          onChangeText={setDisplayName}
          autoComplete="nickname"
        />
        <TextField
          testID="profile-handle"
          label={t("settings:profile.handle.label")}
          hint={
            handleCheck.status === "available"
              ? t("settings:profile.handle.available")
              : t("settings:profile.handle.hint")
          }
          otherHints={[t("settings:profile.handle.available"), t("settings:profile.handle.hint")]}
          error={handleProblem}
          value={handle}
          onChangeText={(value) => setHandle(value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={24}
        />
        <TextField
          testID="profile-bio"
          label={t("settings:profile.bio.label")}
          placeholder={t("settings:profile.bio.placeholder")}
          hint={`${lengths.bio} / ${MAX_BIO}`}
          error={
            lengths.bio > MAX_BIO
              ? t("settings:profile.tooLong", { max: MAX_BIO })
              : errorFor("bio")
          }
          value={bio}
          onChangeText={setBio}
          multiline
        />
        <TextField
          testID="profile-school"
          label={t("settings:profile.school.label")}
          placeholder={t("settings:profile.school.placeholder")}
          hint={t("settings:profile.school.hint")}
          error={
            lengths.school > MAX_SCHOOL
              ? t("settings:profile.tooLong", { max: MAX_SCHOOL })
              : errorFor("school")
          }
          value={school}
          editable={!profile.isPending}
          onChangeText={setSchoolDraft}
        />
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
        <Button
          testID="profile-save"
          loading={save.isPending}
          disabled={!dirty || invalid || handleCheck.status === "checking"}
          onPress={() => {
            setFieldError(null);
            save.mutate();
          }}
        >
          {t("common:actions.save")}
        </Button>
      </View>
    </Section>
  );
}
