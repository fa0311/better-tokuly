import { ADULTS_ONLY } from "@tokuly/core/actions";
import { CircleAlert } from "lucide-react";
import { useTranslation } from "#/lib/use-translation";
import { PostSwitch } from "./post-switch";

/**
 * "For adults only", in every composer: who is under 18 is not shown it.
 */
export function AdultsOnlySwitch({
  checked,
  onChange,
  disabled,
  dark,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  dark?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <PostSwitch
      data-testid="adults-only"
      icon={CircleAlert}
      label={t(ADULTS_ONLY.label)}
      hint={t(ADULTS_ONLY.hint)}
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      dark={dark}
      className={className}
    />
  );
}
