import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { withoutFormFields } from "#/lib/form-in-address";

/**
 * An address with a password or another field of a form in it (`#/lib/form-in-address`) is left for
 * the same page without it: before Start sees the request, whose own redirect of an address with two
 * slashes at its start would carry the whole query along.
 */
export default createServerEntry({
  fetch(request, options) {
    const location = withoutFormFields(new URL(request.url));
    if (location === undefined) return handler.fetch(request, options);
    return new Response(null, { status: 303, headers: { location, "cache-control": "no-store" } });
  },
});
