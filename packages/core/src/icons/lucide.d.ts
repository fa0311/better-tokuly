/**
 * `lucide` ships one file per icon and types only for all of them together. Read one by one, an app
 * bundler that keeps every export of a module (Metro) takes in the icons used and no others.
 */
declare module "lucide/dist/esm/icons/*.mjs" {
  const shape: import("./index").IconShape;
  export default shape;
}
