/**
 * Making something: the create button of the frame, and what a page tells it. What there is to make
 * is the subject "me" of `@tokuly/core/actions`.
 *
 *   useCreateSubject(() => ({ community: handle }));   // what is made while this page is open is for it
 *
 * An empty page and the one action that fills it is `./nothing`, which the frame does not carry.
 */
export { CreateButton } from "./create-button";
export { CreateHost } from "./create-host";
export { CreateSubjectContext, type PageSubject, useCreateSubject } from "./store";
