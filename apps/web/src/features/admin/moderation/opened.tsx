import { admin } from "@tokuly/api";
import { durationClock } from "@tokuly/core/format";
import { byteSize } from "@tokuly/core/format/bytes";
import { decodeSaid, type MediaItem, type SaidPart } from "@tokuly/secret-talk/payload";
import { useTranslation } from "#/lib/use-translation";
import { type Tone, ToneChip } from "../ui/tone";

const { SealedCheck } = admin;

const CHIPS: Partial<
  Record<admin.SealedCheck, [tone: Tone, text: "checked" | "notChecked" | "mismatch" | "pending"]>
> = {
  [SealedCheck.CHECKED]: ["good", "checked"],
  [SealedCheck.NOT_CHECKED]: ["info", "notChecked"],
  [SealedCheck.DOES_NOT_MATCH]: ["warn", "mismatch"],
  [SealedCheck.PENDING]: ["neutral", "pending"],
};

/** Whether something of a secret talk is what was sent there; nothing for what is from elsewhere. */
export function SealedChip({ check }: { check: admin.SealedCheck }) {
  const { t } = useTranslation("admin");
  const chip = CHIPS[check];
  return chip ? <ToneChip tone={chip[0]}>{t(`moderation.sealed.${chip[1]}`)}</ToneChip> : null;
}

/** What a message of a secret talk says, and its edits, as a report brought them. */
export function Opened({ messages }: { messages: admin.CaseOpenedMessage[] }) {
  const { t } = useTranslation("admin");
  const has = (check: admin.SealedCheck) => messages.some((message) => message.check === check);
  if (messages.length === 0) return null;
  return (
    <div className="mt-1 flex flex-col gap-3 rounded-2xl bg-surface-2 p-3">
      {messages.map((message) => (
        <div
          key={message.messageId}
          className="flex flex-col items-start gap-1.5"
          data-testid="opened-message"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-xs font-bold text-ink-soft">
              {t(message.edit ? "moderation.sealed.edit" : "moderation.sealed.message")}
            </span>
            <SealedChip check={message.check} />
          </div>
          <Said message={message} />
        </div>
      ))}
      {has(SealedCheck.NOT_CHECKED) && (
        <p className="text-xs text-ink-soft">{t("moderation.sealed.notCheckedHint")}</p>
      )}
      {has(SealedCheck.DOES_NOT_MATCH) && (
        <p className="text-xs text-ink-soft">{t("moderation.sealed.mismatchHint")}</p>
      )}
    </div>
  );
}

/** In words only: what the sender's client wrote as an address is not loaded, nor a link. */
function Said({ message }: { message: admin.CaseOpenedMessage }) {
  const { t } = useTranslation("admin");
  const said = decodeSaid(message.said);
  if (!said || said.t === "react")
    return (
      <>
        <p className="text-xs text-ink-faint">{t("moderation.sealed.raw")}</p>
        <p className="font-mono text-xs break-all whitespace-pre-wrap">{message.said}</p>
      </>
    );
  if (said.t === "stamp")
    return <p className="break-words">{t("moderation.sealed.stamp", { name: said.stamp.name })}</p>;
  return (
    <>
      {said.t === "media" && (
        <ul className="flex flex-col gap-1.5">
          {said.items.map((item) => (
            <File
              key={item.file.url}
              item={item}
              check={message.check}
              handedIn={message.files.find((file) => file.assetId === item.file.url)}
            />
          ))}
        </ul>
      )}
      {said.text && <p className="break-words whitespace-pre-wrap">{said.text}</p>}
    </>
  );
}

function File({
  item,
  check,
  handedIn,
}: {
  item: MediaItem<SaidPart>;
  check: admin.SealedCheck;
  handedIn?: admin.CaseOpenedFile;
}) {
  const { t, i18n } = useTranslation("admin");
  const { file, width, height, duration } = item;
  const facts = [
    file.filename,
    file.contentType,
    byteSize(BigInt(file.size), i18n.language),
    width && height && `${width}×${height}`,
    duration !== undefined && durationClock(duration),
  ];
  const state = !handedIn ? "keptBack" : handedIn.uploadAssetId ? "below" : "wrongKey";
  return (
    <li>
      <p className="break-all">{facts.filter(Boolean).join(" · ")}</p>
      {/* Those of a message from before the checks came on their own: nothing says which is which. */}
      {check !== SealedCheck.NOT_CHECKED && (
        <p className="text-xs text-ink-soft">{t(`moderation.sealed.${state}`)}</p>
      )}
    </li>
  );
}
