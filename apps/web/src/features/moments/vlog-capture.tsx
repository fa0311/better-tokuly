import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { media } from "@tokuly/api";
import { AFTER, vlogThings } from "@tokuly/core/actions";
import { circleKeys, isCloseFriends } from "@tokuly/core/friends";
import {
  cleanVlogCaption,
  PLAIN_LOOK,
  VLOG_AUDIENCE_CHOICES,
  VLOG_CAPTION_MAX,
  VLOG_SECONDS,
  type VlogAudienceChoice,
  type VlogLook,
  videoLook,
  vlogAudience,
  vlogsChanged,
} from "@tokuly/core/moments";
import { Film, RefreshCcw, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Button } from "#/components/ui/button";
import { useAppForm } from "#/components/ui/form";
import { Page } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { useNextStep } from "#/features/engagement/next-step";
import { circleClient } from "#/features/friends/follow-data";
import { useAddMedia } from "#/features/media";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { errorMessage } from "#/lib/errors";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { useHideTabBar } from "#/stores/shell";
import { useVlogGroups, vlogClient } from "./api";
import { VlogLookEditor } from "./vlog-look";

/** Width by height of a vlog, as every list and player frames it. */
const ASPECT = 3 / 4;

/**
 * Films two seconds and posts them: the camera first, then the clip on a loop with a filter, a drawing
 * and a word, who sees it and whether the place goes with it. Where the browser has no camera to give, the camera
 * says so and offers the device's own and the library.
 * `group`: the group chat it is filmed for.
 */
export function VlogCaptureScreen({ group }: { group: string | undefined }) {
  const { t } = useTranslation("moments");
  const [clip, setClip] = useState<File>();
  const [look, setLook] = useState(PLAIN_LOOK);
  useHideTabBar();
  const camera = useAddMedia({
    rules: {
      kinds: ["video"],
      max: 1,
      maxVideoSeconds: VLOG_SECONDS,
      aspect: ASPECT,
      tools: ["trim"],
      takenTools: [],
    },
    onAdd: ([file]) => {
      setClip(file);
      // What was drawn was drawn on the other clip; the filter stays.
      setLook((look) => ({ ...look, strokes: [] }));
    },
    testId: "vlog-file",
  });
  // The camera is what this screen is for: it opens with it.
  useEffect(() => camera.openCamera(), []);

  return (
    <Page title={clip ? t("vlog.review.title") : t("vlog.capture")} back={{ fallback: "/vlog" }}>
      {clip ? (
        <Review
          clip={clip}
          look={look}
          onLook={setLook}
          group={group}
          onRetake={camera.openCamera}
        />
      ) : (
        <div className="mx-auto grid aspect-[3/4] w-full max-w-sm place-items-center rounded-card bg-surface-2">
          <Button size="lg" icon={<Film className="size-5" />} onClick={camera.openCamera}>
            {t("vlog.openCamera")}
          </Button>
        </div>
      )}
      {camera.node}
    </Page>
  );
}

function Review({
  clip,
  look,
  onLook,
  group,
  onRetake,
}: {
  clip: File;
  look: VlogLook;
  onLook(change: (look: VlogLook) => VlogLook): void;
  group: string | undefined;
  onRetake(): void;
}) {
  const { t } = useTranslation("moments");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const made = URL.createObjectURL(clip);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [clip]);
  const [progress, setProgress] = useState(0);
  /** The clip once it is up, with the look it was made with: a post that failed is tried again without sending it again. */
  const uploaded = useRef<{ clip: File; look: VlogLook; assetId: string }>(undefined);
  const map = useOnTheMap();
  const next = useNextStep(AFTER.vlogPosted);

  const form = useAppForm({
    defaultValues: {
      caption: "",
      audience: (group ? "group" : "friends") as VlogAudienceChoice,
      circleId: "",
      conversationId: group ?? "",
      adultsOnly: false,
    },
    onSubmit: async ({ value }) => {
      setProgress(0);
      try {
        if (uploaded.current?.clip !== clip || uploaded.current.look !== look) {
          const { id } = await uploadAndProcess(clip, {
            purpose: media.AssetPurpose.VLOG,
            look: videoLook(look),
            onProgress: setProgress,
          });
          uploaded.current = { clip, look, assetId: id };
        }
        const { vlog } = await vlogClient().postVlog({
          assetId: uploaded.current.assetId,
          caption: cleanVlogCaption(value.caption),
          onMap: map.onMap,
          adultsOnly: value.adultsOnly,
          ...vlogAudience(value.audience, value),
        });
        vlogsChanged(queryClient);
        toast.success(t("vlog.review.posted"), vlog && next(vlogThings(vlog)));
        if (map.onMap && !vlog?.where) toast(t("vlog.review.locationFailed"));
        const search =
          value.audience === "group"
            ? { tab: "groups" as const, group: value.conversationId }
            : { tab: "mine" as const };
        void navigate({ to: "/vlog", search, replace: true });
      } catch (error) {
        toast.error(t("vlog.review.failed"), {
          description: errorMessage(error, { namespace: "moments" }),
        });
      }
    },
  });
  const audience = useStore(form.store, (state) => state.values.audience);
  const sending = useStore(form.store, (state) => state.isSubmitting);
  const circles = useQuery({
    queryKey: circleKeys.list,
    queryFn: async ({ signal }) => (await circleClient().listCircles({}, { signal })).circles,
    enabled: audience === "circle",
  });
  const own = (circles.data ?? []).filter((circle) => !isCloseFriends(circle));
  const groups = useVlogGroups(audience === "group");

  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-4">
        <VlogLookEditor src={url} look={look} onChange={onLook} disabled={sending} />
        <form.AppField name="caption">
          {(field) => (
            <field.TextField
              label={t("vlog.review.caption")}
              placeholder={t("vlog.review.captionPlaceholder")}
              maxLength={VLOG_CAPTION_MAX}
              disabled={sending}
            />
          )}
        </form.AppField>
        <SelectField<VlogAudienceChoice>
          label={t("vlog.review.audience")}
          value={audience}
          onChange={(choice) => form.setFieldValue("audience", choice)}
          disabled={sending}
          options={VLOG_AUDIENCE_CHOICES.map(({ value, label }) => ({ value, label: t(label) }))}
        />
        {audience === "circle" &&
          (circles.data && own.length === 0 ? (
            <p className="px-1 text-sm text-ink-soft">{t("vlog.review.circleNone")}</p>
          ) : circles.isLoadingError ? (
            <p className="px-1 text-sm text-ink-soft">{errorMessage(circles.error)}</p>
          ) : (
            <form.AppField
              name="circleId"
              validators={{
                onChange: ({ value }) =>
                  own.some(({ id }) => id === value) ? undefined : t("vlog.review.circleMissing"),
              }}
            >
              {(field) => (
                <div>
                  <SelectField
                    label={t("vlog.review.circle")}
                    value={field.state.value}
                    onChange={field.handleChange}
                    disabled={sending || !circles.data}
                    options={own.map(({ id, emoji, name }) => ({
                      value: id,
                      label: `${emoji} ${name}`,
                    }))}
                  />
                  <field.Errors />
                </div>
              )}
            </form.AppField>
          ))}
        {audience === "group" &&
          (groups.data?.length === 0 ? (
            <p className="px-1 text-sm text-ink-soft">{t("vlog.review.groupNone")}</p>
          ) : groups.isLoadingError ? (
            <p className="px-1 text-sm text-ink-soft">{errorMessage(groups.error)}</p>
          ) : (
            <form.AppField
              name="conversationId"
              validators={{
                onChange: ({ value }) =>
                  groups.data?.some((one) => one.conversationId === value)
                    ? undefined
                    : t("vlog.review.groupMissing"),
              }}
            >
              {(field) => (
                <div>
                  <SelectField
                    label={t("vlog.review.group")}
                    value={
                      groups.data?.some((one) => one.conversationId === field.state.value)
                        ? field.state.value
                        : ""
                    }
                    onChange={field.handleChange}
                    disabled={sending || !groups.data}
                    options={(groups.data ?? []).map((one) => ({
                      value: one.conversationId,
                      label: one.name,
                    }))}
                  />
                  <field.Errors />
                </div>
              )}
            </form.AppField>
          ))}
        <OnTheMapSwitch place={map} />
        <form.AppField name="adultsOnly">
          {(field) => (
            <field.Control>
              {(adultsOnly: boolean, change) => (
                <AdultsOnlySwitch checked={adultsOnly} onChange={change} />
              )}
            </field.Control>
          )}
        </form.AppField>
        <form.SubmitButton
          block
          size="lg"
          variant="lime"
          icon={<Send className="size-5" />}
          disabled={
            (audience === "circle" && own.length === 0) ||
            (audience === "group" && !groups.data?.length)
          }
        >
          {sending
            ? t("vlog.review.posting", { percent: Math.round(progress * 100) })
            : t("vlog.review.post")}
        </form.SubmitButton>
        <Button
          variant="secondary"
          block
          icon={<RefreshCcw className="size-4" />}
          disabled={sending}
          onClick={onRetake}
        >
          {t("vlog.review.retake")}
        </Button>
      </form.Form>
    </form.AppForm>
  );
}
