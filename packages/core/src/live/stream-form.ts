import type { MessageInitShape } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { common, live, toMillis, video } from "@tokuly/api";
import { minuteClock, zonedMoment, zonedTime } from "../format";
import { DELIVERY_DEFAULTS, parseStreamTags } from "./details";

const { StreamStatus } = live;

/** What a streamer fills in for a new stream, and changes on one of theirs. */
export interface StreamForm {
  title: string;
  description: string;
  /** As typed: `parseStreamTags` reads them. */
  tags: string;
  category: video.VideoCategory;
  game: string;
  visibility: common.Visibility;
  /** For CIRCLE: one of the streamer's circles. */
  circleId: string;
  scheduled: boolean;
  /** The planned start on the account's clock: `YYYY-MM-DD` and `HH:MM`. */
  date: string;
  time: string;
  lowLatency: boolean;
  dvrEnabled: boolean;
  autoArchive: boolean;
  autoStart: boolean;
  giftsEnabled: boolean;
  /** `undefined` = the one it has, `""` = none, otherwise the upload to use. */
  thumbnailAssetId: string | undefined;
}

/**
 * The form of `stream`, or of a new one: public (followers for an account that may not post to
 * everyone, `limited`), starting at the next full hour, half an hour out at the soonest, if it is
 * scheduled at all.
 */
export function streamForm(
  stream: live.Stream | undefined,
  zone: string,
  { limited = false, now = Date.now() }: { limited?: boolean; now?: number } = {},
): StreamForm {
  const summary = stream?.summary;
  const planned = summary?.scheduledAt ? toMillis(summary.scheduledAt) : undefined;
  const start = zonedTime(planned ?? Math.ceil((now + 30 * 60_000) / 3_600_000) * 3_600_000, zone);
  return {
    title: summary?.title ?? "",
    description: stream?.description ?? "",
    tags: stream?.tags.join(", ") ?? "",
    category: summary?.category ?? video.VideoCategory.UNSPECIFIED,
    game: summary?.game ?? "",
    visibility:
      summary?.visibility || (limited ? common.Visibility.FOLLOWERS : common.Visibility.PUBLIC),
    circleId: stream?.studio?.circleId ?? "",
    scheduled: planned !== undefined,
    date: start.date,
    time: minuteClock(start.minute),
    lowLatency: summary?.lowLatency ?? DELIVERY_DEFAULTS.lowLatency,
    dvrEnabled: stream?.dvrEnabled ?? DELIVERY_DEFAULTS.dvrEnabled,
    autoArchive: stream?.autoArchive ?? DELIVERY_DEFAULTS.autoArchive,
    autoStart: stream?.studio?.autoStart ?? DELIVERY_DEFAULTS.autoStart,
    giftsEnabled: stream?.giftsEnabled ?? DELIVERY_DEFAULTS.giftsEnabled,
    thumbnailAssetId: undefined,
  };
}

/** The planned start the form says, if the stream is scheduled. */
function plannedStart(form: StreamForm, zone: string) {
  if (!form.scheduled || !form.date || !form.time) return undefined;
  const [hours = 0, minutes = 0] = form.time.split(":").map(Number);
  return timestampFromMs(zonedMoment(form.date, hours * 60 + minutes, zone));
}

const circleOf = (form: StreamForm) =>
  form.visibility === common.Visibility.CIRCLE ? form.circleId : "";

const sameAudience = (a: StreamForm, b: StreamForm) =>
  a.visibility === b.visibility && circleOf(a) === circleOf(b);

/** A new stream from its form (the channel and the chat's rules are the caller's to add). */
export function streamToCreate(form: StreamForm, zone: string) {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    tags: parseStreamTags(form.tags),
    category: form.category,
    game: form.game.trim(),
    visibility: form.visibility,
    circleId: circleOf(form),
    scheduledAt: plannedStart(form, zone),
    lowLatency: form.lowLatency,
    dvrEnabled: form.dvrEnabled,
    autoArchive: form.autoArchive,
    autoStart: form.autoStart,
    giftsEnabled: form.giftsEnabled,
    thumbnailAssetId: form.thumbnailAssetId ?? "",
  } satisfies MessageInitShape<typeof live.CreateStreamRequestSchema>;
}

/**
 * What saving the form of a stream sends: only what was changed in it since it was opened
 * (`before`). A stream narrowed or renamed on another device meanwhile keeps that, and a start
 * that was not moved is not sent back (the form shows minutes, the stored start has seconds, and
 * one already past would be refused with the whole edit). The start and auto-start are fixed once
 * the stream is on air; of one that is over only its words and audience change. An empty object:
 * nothing was changed.
 */
export function streamChanges(
  before: StreamForm,
  after: StreamForm,
  status: live.StreamStatus,
  zone: string,
): Omit<MessageInitShape<typeof live.UpdateStreamRequestSchema>, "streamId" | "$typeName"> {
  const was = streamToCreate(before, zone);
  const is = streamToCreate(after, zone);
  const changed = <K extends keyof typeof is>(key: K) =>
    is[key] === was[key] ? {} : ({ [key]: is[key] } as Pick<typeof is, K>);
  const words = {
    ...changed("title"),
    ...changed("description"),
    // The circle goes with the audience: the server reads it only next to one.
    ...(sameAudience(before, after) ? {} : { visibility: is.visibility, circleId: is.circleId }),
  };
  if (status === StreamStatus.ENDED) return words;
  const upcoming = status === StreamStatus.UPCOMING;
  const moved =
    after.scheduled &&
    (!before.scheduled || after.date !== before.date || after.time !== before.time);
  return {
    ...words,
    ...changed("category"),
    ...changed("game"),
    ...changed("lowLatency"),
    ...changed("dvrEnabled"),
    ...changed("autoArchive"),
    ...changed("giftsEnabled"),
    ...(is.tags.join() === was.tags.join() ? {} : { tags: { tags: is.tags } }),
    ...(after.thumbnailAssetId === undefined ? {} : { thumbnailAssetId: after.thumbnailAssetId }),
    ...(upcoming ? changed("autoStart") : {}),
    ...(upcoming && moved ? { scheduledAt: is.scheduledAt } : {}),
    ...(upcoming && before.scheduled && !after.scheduled ? { clearSchedule: true } : {}),
  };
}

/**
 * The form over a newer state of the stream: what was changed in it since `before` stays, the
 * rest follows the server. Used when the stream was read again under an open form (it was
 * narrowed on another device, it went on air), and after a save, during which the person may have
 * gone on editing. An audience stays with its circle, a planned start is one choice.
 */
export function carryStreamEdits(
  before: StreamForm,
  form: StreamForm,
  now: StreamForm,
): StreamForm {
  const kept = <K extends keyof StreamForm>(...keys: K[]) =>
    keys.some((key) => form[key] !== before[key])
      ? (Object.fromEntries(keys.map((key) => [key, form[key]])) as Pick<StreamForm, K>)
      : {};
  return {
    ...now,
    ...kept("title"),
    ...kept("description"),
    ...kept("tags"),
    ...kept("category"),
    ...kept("game"),
    ...(sameAudience(before, form) ? {} : { visibility: form.visibility, circleId: form.circleId }),
    ...kept("scheduled", "date", "time"),
    ...kept("lowLatency"),
    ...kept("dvrEnabled"),
    ...kept("autoArchive"),
    ...kept("autoStart"),
    ...kept("giftsEnabled"),
    ...kept("thumbnailAssetId"),
  };
}
