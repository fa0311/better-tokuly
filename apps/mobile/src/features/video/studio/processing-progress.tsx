import { View } from "react-native";
import { Pulse } from "#/components/page";
import { ProcessingWords } from "#/components/processing-words";

/**
 * How a file on its way is doing: what happens now, and a bar that fills while the file is made and
 * only breathes while it is being checked, for nobody knows how long that takes.
 */
export function ProcessingProgress({
  title,
  lead,
  progress,
  checking,
}: {
  title: string;
  lead: string;
  /** 0..100 of making the file. */
  progress: number;
  checking: boolean;
}) {
  const fill = <View className="h-full bg-lime" style={{ width: `${Math.max(4, progress)}%` }} />;
  return (
    <>
      <ProcessingWords title={title} lead={lead} checking={checking} />
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={title}
        accessibilityValue={checking ? undefined : { min: 0, max: 100, now: progress }}
        className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-surface-3"
      >
        {checking ? (
          <Pulse>
            <View className="h-full bg-lime" />
          </Pulse>
        ) : (
          fill
        )}
      </View>
    </>
  );
}
