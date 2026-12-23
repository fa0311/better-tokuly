import { useTranslation } from "react-i18next";
import { useTakesLong } from "#/lib/withheld";
import { SteadyText } from "./steady-text";

/**
 * What happens to a video or a short on its way: it is made (`title`, `lead`), then checked before
 * others may see it, then that takes longer than usual and the screen can be left. In the room of
 * all it may say, so nothing below moves.
 */
export function ProcessingWords({
  title,
  lead,
  checking,
  testID,
}: {
  /** Said while the file is made. */
  title: string;
  lead: string;
  /** The file is made and is being looked at before others may see it. */
  checking: boolean;
  testID?: string;
}) {
  const { t } = useTranslation("media");
  const long = useTakesLong(checking);
  return (
    <>
      <SteadyText
        testID={testID}
        others={[title, t("check.title")]}
        className="font-black text-ink"
        accessibilityLiveRegion="polite"
      >
        {checking ? t("check.title") : title}
      </SteadyText>
      <SteadyText
        others={[lead, t("check.hidden"), t("check.leave")]}
        className="text-sm leading-5 text-ink-soft"
      >
        {long ? t("check.leave") : checking ? t("check.hidden") : lead}
      </SteadyText>
    </>
  );
}
