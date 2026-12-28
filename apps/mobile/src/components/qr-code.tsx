import { View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Skeleton } from "#/components/page";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";

/** The white around the code inside its picture. */
const quiet = (size: number) => Math.round(size / 9);

/**
 * A QR code in its frame: dark on white whatever the theme, with white around it as wide as four of
 * its squares, which is what a camera needs to find it. Without a `value` its place is kept.
 */
export function QrCode({
  value,
  size,
  label,
  testID,
}: {
  value: string | undefined;
  size: number;
  label: string;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      className="rounded-3xl bg-white p-3"
      style={sticker(colors, "sm")}
    >
      {value ? (
        <QRCode
          value={value}
          size={size}
          color={INK_ON_BRIGHT}
          backgroundColor="#ffffff"
          quietZone={quiet(size)}
        />
      ) : (
        <View style={{ width: size, height: size }}>
          <Skeleton className="size-full rounded-2xl" />
        </View>
      )}
    </View>
  );
}
