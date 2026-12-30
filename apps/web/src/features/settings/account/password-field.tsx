import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { FormTextField } from "#/components/ui/form";
import { useTranslation } from "#/lib/use-translation";

/** The show / hide button inside a password field. */
function VisibilityToggle({ visible, onToggle }: { visible: boolean; onToggle(): void }) {
  const { t } = useTranslation("settings");
  return (
    <button
      type="button"
      aria-label={visible ? t("account.password.hide") : t("account.password.show")}
      aria-pressed={visible}
      onClick={onToggle}
      className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
    >
      {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
    </button>
  );
}

/** A password field of a form (`components/ui/form`), with a show / hide toggle. */
export function FormPasswordField(
  props: Omit<ComponentProps<typeof FormTextField>, "type" | "trailing" | "revealed">,
) {
  const [visible, setVisible] = useState(false);
  return (
    <FormTextField
      kind="password"
      {...props}
      revealed={visible}
      trailing={<VisibilityToggle visible={visible} onToggle={() => setVisible(!visible)} />}
    />
  );
}
