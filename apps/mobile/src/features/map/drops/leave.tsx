import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { type common, geo, media } from "@tokuly/api";
import {
  DROP_FIELD_OF_REASON,
  DROP_PEOPLE_MAX,
  DROP_PICTURES_MAX,
  DROP_TEXT_MAX,
  type DropAttempt,
  type DropDraft,
  type DropSpot,
  dropAttempt,
  dropTextRule,
  leaveDrop,
  mayLeave,
  WHOM,
  type Whom,
} from "@tokuly/core/drops";
import { isCloseFriends } from "@tokuly/core/friends";
import { dropPath } from "@tokuly/core/map";
import { formatCoins } from "@tokuly/core/wallet";
import { randomUUID } from "expo-crypto";
import { type Href, router } from "expo-router";
import { ImagePlus, Smile, UserPlus, X } from "lucide-react-native";
import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { UserFace, UserName } from "#/components/identity";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { useCircles } from "#/features/friends/circles";
import { FriendPicker } from "#/features/friends/friend-picker";
import { PhotoStrip } from "#/features/media/photo-strip";
import { usePhotoUploads } from "#/features/media/photos";
import { asAccount } from "#/features/session/as-account";
import { StampPicker } from "#/features/stamps/picker";
import { StampImage } from "#/features/stamps/stamp-image";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { GiftFields, useGiftChoice } from "./gift";

type Spot = DropSpot & { name?: string };

const EMPTY = {
  text: "",
  stamp: null as common.StampRef | null,
  whom: "friends" as Whom,
  circleId: "",
  people: [] as common.UserSummary[],
  giftCoins: 0,
  giftShares: 1,
};

/**
 * Leaves a drop at a spot the person picked, as the web's form: a few words, pictures and a stamp,
 * and whom it is for. Where they are themselves plays no part in it.
 */
export function LeaveDropForm({
  visible,
  spot,
  onClose,
}: {
  visible: boolean;
  spot: Spot;
  onClose(): void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="leave-drop">
      {/* Mounted on every opening: the drop lies where it was asked for, whatever the map does under it. */}
      {visible && <Fields spot={spot} onDone={onClose} />}
    </Sheet>
  );
}

function Fields({ spot, onDone }: { spot: Spot; onDone(): void }) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [where] = useState(spot);
  const [picking, setPicking] = useState<"stamp" | "people">();
  const photos = usePhotoUploads(DROP_PICTURES_MAX, { purpose: media.AssetPurpose.DROP });

  const draftOf = ({ stamp, people, ...value }: typeof EMPTY): DropDraft => ({
    ...value,
    stampId: stamp?.id,
    pictureAssetIds: photos.assetIds,
    peopleIds: people.map(({ id }) => id),
  });
  // What the server has not answered with: sent again, it is the same drop and is paid once.
  const last = useRef<DropAttempt>(undefined);
  const form = useAppForm({
    defaultValues: EMPTY,
    onSubmit: async ({ value, formApi }) => {
      const attempt = dropAttempt(last.current, where, draftOf(value), randomUUID);
      last.current = attempt;
      try {
        const drop = await asAccount((account) =>
          leaveDrop(queryClient, () => account.api.service(geo.DropService), attempt),
        );
        if (!drop) return;
        toast.success(t("drops.form.done"));
        onDone();
        router.push(dropPath(drop.id) as Href);
      } catch (error) {
        showRefusal(formApi, error, DROP_FIELD_OF_REASON, "map");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const values = useStore(form.store, (state) => state.values);
  const { stamp, whom, people, giftCoins, giftShares } = values;
  // Not while it is sent: the coins that leave for this drop are not missing for it.
  const short = useGiftChoice(giftCoins).short && !submitting;

  return (
    <FormScrollView contentContainerClassName="gap-4 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-xl font-black text-ink">
          {t("drops.leave")}
        </Text>
        <Text className="text-sm text-ink-soft">{t("drops.form.lead")}</Text>
      </View>
      <SentFields sending={submitting} className="gap-4">
        <Text
          testID="leave-drop-where"
          numberOfLines={1}
          accessibilityLabel={`${t("drops.form.where")} ${where.name ?? t("drops.form.point")}`}
          className="overflow-hidden rounded-2xl bg-surface-2 px-4 py-3 font-black text-ink"
        >
          📍 {where.name ?? t("drops.form.point")}
        </Text>
        <form.AppField name="text" validators={{ onChange: dropTextRule }}>
          {(field) => (
            <field.TextField
              namespace="map"
              testID="leave-drop-text"
              label={t("drops.form.text")}
              placeholder={t("drops.form.placeholder")}
              maxLength={DROP_TEXT_MAX}
              multiline
            />
          )}
        </form.AppField>
        {/* A picture, the stamp and what adds one are of one size: adding moves nothing below them. */}
        <PhotoStrip
          photos={photos.photos}
          onRemove={photos.remove}
          after={
            <>
              {!photos.full && (
                <AddTile
                  testID="leave-drop-picture"
                  label={t("drops.form.addPicture")}
                  icon={<ImagePlus size={26} color={colors["ink-soft"]} />}
                  onPress={photos.pick}
                />
              )}
              {stamp ? (
                <View className="size-24 items-center justify-center rounded-2xl bg-surface-2">
                  <StampImage stamp={stamp} size={80} />
                  <Pressable
                    testID="leave-drop-remove-stamp"
                    accessibilityRole="button"
                    accessibilityLabel={t("drops.form.removeStamp")}
                    hitSlop={8}
                    onPress={() => form.setFieldValue("stamp", null)}
                    className="absolute top-1 right-1 rounded-full bg-black/60 p-1"
                  >
                    <X color="#ffffff" size={14} />
                  </Pressable>
                </View>
              ) : (
                <AddTile
                  testID="leave-drop-stamp"
                  label={t("drops.form.addStamp")}
                  icon={<Smile size={26} color={colors["ink-soft"]} />}
                  onPress={() => setPicking("stamp")}
                />
              )}
            </>
          }
        />
        <form.AppField name="whom">
          {(field) => (
            <field.Select<Whom>
              testID="leave-drop-whom"
              label={t("drops.form.whom")}
              options={WHOM.map(({ value, label }) => ({ value, label: t(label) }))}
            />
          )}
        </form.AppField>
        {whom === "circle" && (
          <CirclePick>
            {(options) => (
              <form.AppField name="circleId">
                {(field) => (
                  <field.Select
                    testID="leave-drop-circle"
                    label={t("drops.form.circle")}
                    options={options}
                  />
                )}
              </form.AppField>
            )}
          </CirclePick>
        )}
        {whom === "people" && (
          <View className="flex-row flex-wrap items-center gap-2">
            {people.map((user) => (
              <View
                key={user.id}
                className="flex-row items-center gap-1.5 rounded-full bg-brand-soft py-1 pr-3 pl-1"
              >
                <UserFace link={false} user={user} size="xs" />
                <View className="max-w-28">
                  <UserName link={false} user={user} size="sm" className="font-bold text-ink" />
                </View>
              </View>
            ))}
            <Button
              testID="leave-drop-people"
              size="sm"
              variant="secondary"
              icon={<UserPlus size={16} color={colors.ink} />}
              onPress={() => setPicking("people")}
            >
              {t("drops.form.choose")}
            </Button>
          </View>
        )}
        <GiftFields
          coins={giftCoins}
          shares={giftShares}
          short={short}
          onCoins={(coins) => form.setFieldValue("giftCoins", coins)}
          onShares={(shares) => form.setFieldValue("giftShares", shares)}
        />
      </SentFields>
      <Text className="text-xs leading-5 text-ink-soft">{t("drops.form.told")}</Text>
      {short ? (
        <Button
          testID="drop-gift-buy"
          size="lg"
          variant="lime"
          block
          onPress={() => {
            onDone();
            router.push("/wallet/buy");
          }}
        >
          {t("drops.gift.buy")}
        </Button>
      ) : (
        <form.AppForm>
          <form.SubmitButton
            testID="leave-drop-submit"
            size="lg"
            block
            disabled={photos.busy || !mayLeave(draftOf(values))}
          >
            {giftCoins > 0
              ? t("drops.gift.submit", { coins: formatCoins(BigInt(giftCoins)) })
              : t("drops.form.submit")}
          </form.SubmitButton>
        </form.AppForm>
      )}
      {photos.node}
      <StampPicker
        visible={picking === "stamp"}
        onPick={(picked) => form.setFieldValue("stamp", picked)}
        onClose={() => setPicking(undefined)}
      />
      <FriendPicker
        testID="leave-drop-friend"
        visible={picking === "people"}
        title={t("drops.form.chooseTitle")}
        initial={people}
        limit={DROP_PEOPLE_MAX}
        confirmLabel={t("common:actions.done")}
        onConfirm={(chosen) => {
          form.setFieldValue("people", chosen);
          setPicking(undefined);
        }}
        onClose={() => setPicking(undefined)}
      />
    </FormScrollView>
  );
}

function AddTile({
  label,
  icon,
  onPress,
  testID,
}: {
  label: string;
  icon: ReactNode;
  onPress(): void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="size-24 items-center justify-center rounded-2xl border-2 border-dashed border-line active:bg-surface-2"
    >
      {icon}
    </Pressable>
  );
}

/** One of the person's circles; how to make one, to who has none. */
function CirclePick({
  children,
}: {
  children(options: { value: string; label: string }[]): ReactNode;
}) {
  const { t } = useTranslation("map");
  const circles = useCircles();
  const own = circles.data?.filter((circle) => !isCloseFriends(circle));
  if (circles.isLoadingError)
    return <Text className="px-1 text-sm text-ink-soft">{errorMessage(circles.error)}</Text>;
  if (own?.length === 0)
    return (
      <Text testID="leave-drop-circle-none" className="px-1 text-sm text-ink-soft">
        {t("drops.form.circleNone")}
      </Text>
    );
  return children(
    (own ?? []).map(({ id, emoji, name }) => ({ value: id, label: `${emoji} ${name}` })),
  );
}
