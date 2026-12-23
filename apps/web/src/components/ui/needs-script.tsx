import { useTranslation } from "#/lib/use-translation";

/**
 * Right before a `<form>` the server draws: with scripting off it stands in the form's place and says
 * why. A session lives in the page's own code (the access token is only there, and everything behind
 * the sign-in is drawn in the browser), so a form that signed someone in without it would lead to an
 * empty page. With scripting on it takes no room. `visible`: a card the server holds back until its code
 * runs (`ShowTogether`) would keep this back for good.
 */
export function NeedsScript() {
  const { t } = useTranslation("common");
  return (
    <noscript>
      <style>{"noscript+form{display:none!important}"}</style>
      <p
        className="visible rounded-2xl bg-brand-soft px-4 py-3 text-sm font-bold leading-relaxed"
        data-testid="needs-script"
      >
        {t("document.needsScript")}
      </p>
    </noscript>
  );
}
