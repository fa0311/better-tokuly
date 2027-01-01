#!/usr/bin/env node
/**
 * What the first page of each route makes the browser download, from the
 * production build (`vite build` first): the scripts and styles the server
 * puts in the page (TanStack Start's route manifest: the root's, then those
 * of every route down to the one opened), compressed with gzip. On top of
 * that, a signed-in page waits for the signed-in layout's own chunks and the
 * background features (`background.tsx`: the chunks the layout's glob points
 * to, with what they import), counted together on their own line. The hub page (`/me`) also counts its cards and the sources of
 * the badges its tiles show (`features/<area>/hub-card.tsx`, `badges.ts`,
 * fetched with it). Chunks
 * a page imports while it runs (strings, a dialog) never hold up the first
 * render and are not counted.
 *
 * The players on other sites (`src/embed`) are a build of their own and have lines of their own: what
 * every embed on a page costs whoever only reads that page (its script and its styles; the page itself
 * and the picture come on top), and what one costs once somebody plays it (the player and hls.js).
 * Their budgets are in bytes: the page they weigh on is not ours.
 *
 *   node scripts/startup-size.mjs            the table
 *   node scripts/startup-size.mjs --check    also fail when a number is over `startup-budget.json`
 *
 * The budget holds the load every page shares (the root), what a signed-in
 * page adds for its layout and the background features, and the heaviest single route.
 *
 * What the check is for: catching code that was loaded by accident (a library or a rare screen
 * pulled into what every page waits for), not squeezing the numbers. Each budget therefore sits
 * a few kB above the measured size: an ordinary, intended addition fits, an accidental import
 * does not. When a number goes over, ask whether the load was meant. If it was not, load it on
 * demand; if it was, raise the budget in that PR, back to a few kB above the new size, and say
 * why. Nobody trims a number for its own sake.
 *
 * The root carries the route tree: every route's definition (its path, search
 * rules and the list of chunks it loads, not its screen) is in it, so each new
 * route adds a little. The two mini-app routes (#571) took the root from 255.0
 * to 255.3 kB with no mini-app code in it; the root budget is 255.5 kB since.
 * Routes and shared chunks added after that (each chunk a route loads was named
 * in the route tree) took it past 255.5 kB; the budget is 255.6 kB since #669.
 * Since #696 a route's lazy import names only its stylesheets
 * (`modulePreload.resolveDependencies` in `vite.config.ts`), which took the
 * root to 221.7 kB and the background features to 128.8 kB.
 * Since #1456 every dialog is a sheet that drags on phones (Base UI's Drawer, 12 kB), which took
 * the map past 1050 kB; the heaviest route's budget is 1065 kB since.
 * Since #1531 every page holds the permission host (`components/permission-host.tsx`: the queue of
 * questions, the dialog itself loads with the first one) and the shared `permissions` strings'
 * chunk names, which took the root to 256.1 kB; the root budget is 256.2 kB since.
 * The first run's gate in the signed-in layout (`features/settings/first-run/first-run-gate.tsx`; its
 * steps load only when shown) took the map to 1073.1 kB; the heaviest route's budget was 1073.5 kB.
 * The signed-in layout then carried 193 kB of its own, most of it for screens almost nobody sees:
 * the birthdate question, the page of an account under 13 (with the account's deletion and its
 * form library) and, through the settings feature's index, the accounts screen and the people rows
 * of the login page. Those load when shown now; the layout carries 34 kB, the map is back at
 * 1038.0 kB and its budget at 1040 kB. The line for a signed-in page used to leave out what the
 * layout already loaded, so a chunk moving between the two changed the number without changing
 * the download; it counts both now (261.7 kB, 328.5 kB before; budget 263 kB). The three parts
 * loaded on demand are named in the root: 256.4 kB, budget 256.5 kB.
 * The emoji picker (with the popover and the sheet it opens in) came with whatever shows a name,
 * through the emoji feature's index; it loads when one is first opened now, which took a
 * signed-in page to 196.5 kB (budget 198 kB).
 * The budgets sat 0.1 kB above the sizes, so every intended addition failed the check and the
 * root's budget rose three times in a day; they have a margin since: 260, 202 and 1050 kB over
 * 256.4, 196.5 and 1038.0 kB.
 * The client error reports (#1751) put the staff API's description (`admin_pb`, every staff call:
 * 9 kB) in the root, since the service that takes a report is defined there: 271.5 kB, and the map
 * at 1057.1 kB. The code that sends loads with the first error now (`lib/client-errors-send.ts`).
 * What stays was meant: the words of a page loading before it shows, the guest prompt, the share
 * target's and the documents' routes, a tab keeping the page's place took the root to 260.2 kB;
 * its budget is 264 kB. The map is at 1045.8 kB and a signed-in page at 198.8 kB, within theirs.
 * A signed-in page had grown to 202.4 kB on main, over its 202 kB; secret talks (#1812) add 0.4 kB
 * to it (the realtime events and the outbox telling a secret talk's messages apart; the talk's
 * code and its cryptography load when one is used): 202.8 kB, budget 205 kB. The map: 1049.0 kB.
 * The day's features then took the map to 1053.9 kB (the age bands' privacy copy, the offer of the
 * app that shares in the background, which had pulled the whole install feature in for one hook:
 * `lib/app-store.ts` now, 2 kB back). The map is at 1051.9 kB; its budget is 1060 kB.
 * The shared friend picker (#1875) held the hook that lists every friend, and the spaces' and
 * plans' data modules re-exported it from there: the picker, its dialog and the sheet came with
 * the spaces' background feature, 250.3 kB. The hook is `lib/friends.ts` now: 203.9 kB.
 * The action model (#2222) took the root to 264.5 kB and the map to 1074.3 kB, over both budgets.
 * The words the search finds an area by (#2230) are part of the navigation every page draws, the
 * switcher asks what the viewer has (staff, a wide window), and the map holds the search field:
 * 268.1 kB for the root, 205.6 kB for a signed-in page, 1081.5 kB for the map; the budgets are 271,
 * 208 and 1085 kB. The settings' words load with the settings and the search.
 * What the action model had brought by accident is out again: whole API modules in the root and the
 * map (`const { Relationship } = identity` at the top of a module keeps all of it), the hub's icons on
 * the map, and the code of a call, which loads when somebody calls. The root is at 265.9 kB, the map
 * at 1067.9 kB; their budgets are 269 and 1072 kB.
 * A friend's actions are one hook for every surface (#2223), and its dialogs (the way there, an
 * alert, a hangout) load with the first one opened anywhere: what the map shares with them is in
 * files of its own now, which pack less well. The map is at 1072.5 kB, its budget at 1076 kB.
 * The actions of plans and events (#2227) are drawn by the feature the map draws its own cards with:
 * the row for a list and the choices of an action. The map is at 1078.0 kB, its budget at 1082 kB; a
 * signed-in page is at 208.0 kB, just over its 208 kB, and gets 210 kB. The link finder, which a
 * card's row had pulled in for one function, is out again (`links/own.ts`: 10 kB).
 * The layer that reads the server's happenings (#2212) adds 0.9 kB to the map (the listing, the stack,
 * "take off the map" and its icon), all of it needed at the first look; the AI consent switch left the
 * chat's `index.ts`, all of which the map's chunk carried (3.3 kB). The map is at 1080.3 kB (1082.9
 * before) and its budget is the next 5 kB: 1085 kB.
 * One home for notes and stories (#2163) took main to 1086.5 kB for the map and 269.0 kB for the
 * root. The sheet of a place or a point (#2224) and the places' pins load with the first look at them;
 * what the map needs before that is 0.9 kB (hearing a press, opening either panel), and the root
 * 0.4 kB (an overlay's address, the way from a place's name to the map). They are at 1087.8 and
 * 269.4 kB; the budgets are the next 5 kB: 1090 and 270 kB.
 * The create button (#2225) is in the frame of every page: the button, its store and what a page says
 * it is about, 1.0 kB of a signed-in page (209.5 kB). Its sheet and the forms it opens load with the first
 * press; what the sheet shares with the map's cards is in a file of its own now, which packs less
 * well. The map is at 1088.9 kB (1087.8 before), within its budget.
 * Disappearing messages (#1250) add 0.7 kB to a signed-in page, all of it meant: reading the kept copy
 * without what is over since (0.4 kB, before anything of it is drawn), the event and the fields in chat's
 * API (0.25 kB) and the server's clock, which the map and the questions had for themselves. What keeps
 * the cache clean afterwards loads once the page is up. 210.2 kB (209.5 before); the budget is 213 kB.
 * With those the map stood at 1090.0 kB on main, at its budget; reading the friends again when an
 * unknown one's pin comes (#2291) is 65 bytes more. The budget is the next 5 kB: 1095 kB.
 * A post on the map (#2226): its card, the finding of it and the dialogs of its actions load with the first
 * one opened. What the map needs before that is reading its address, the mark at its spot and the
 * icons of two actions, 1.7 kB. The map is at 1092.0 kB, within its budget.
 * Changing a birthdate (#1255) adds 0.8 kB to the root: what the account API says of its three calls,
 * which the session's own calls are defined beside, and one route. Its screens and rules load when
 * opened. The root is at 270.2 kB (269.4 on main); its budget is the next 5 kB: 275 kB. The map
 * carries the root: with that and what main has it is at 1095.7 kB, and its budget is 1100 kB.
 * The empty pages (#2229) are one table with one component (`features/create/nothing.tsx`, 3.8 kB with
 * all their emoji, keys and actions), which every page that can be empty loads, the map for somebody
 * without friends among them: a strip that loaded later would move what stands above it. The frame
 * does not carry it. With them and with the cards of plans, events and gatherings (#2227) the map is at
 * 1102.5 kB; its budget is the next 5 kB: 1105 kB.
 * Vlogs on the map (#2346), friends on the map shared with the app (#2405) and the field's message
 * line (#2400) brought the map to 1105.2 kB on main, over that budget, because the quick checks are not
 * waited for. What the web keeps on disk (#1597) adds 1.4 kB. Its budget is the next 5 kB: 1110 kB.
 * With #1597 merged the map stands at 1109.9 kB. A budget one change away from failing stops every web
 * pull request for a reason nobody meant: from here a budget is set about 1.5 % above what main has when
 * it is raised, which a single unintended load (a library, a second copy of a dependency) still breaks
 * and an ordinary change does not. The map's is 1125 kB.
 * The API's version (#2480) adds 2.5 kB to the root (273.7 before): the gate the server's refusal closes,
 * whether the page may reload by itself, the reload, and the toast that offers it. A page whose build is
 * gone cannot load a chunk any more, so none of it can wait for the moment it is needed. The root is at
 * 276.2 kB and its budget 280 kB.
 * Accounts and channels held once (#2661) add 1.3 kB to the root (276.5 before), the store and what finds
 * them in an answer: it has to be there before the first answer is. A signed-in page had 0.1 kB left on
 * main (212.9 of 213 kB) and is at 213.1 kB; its budget is 216 kB, about 1.5 % above what main had.
 * The map had 0.2 kB left on main (1124.8 of 1125 kB); a story as a place to share to (#1560) adds its icon
 * and entry, 0.2 kB, its composer loads when chosen. The budget is 1140 kB, about 1.5 % above what main had.
 * In the same budget a day's replay (#2212) loads with the happenings layer, after the map: what the map
 * has from the start is that one can be open, the way in and what ends it, 1.7 kB.
 * Meeting halfway (#2212) does the same, 0.8 kB: its bar, its sheet and the reckoning load when it is opened.
 * The card of a link in a bio (#1560) adds 4.6 kB to the root (278.7 before): a profile names the message
 * `LinkPreview`, so the session's account API needs the media API's description. What fills the card loads with
 * the first one. The root is at 283.3 kB and its budget 287 kB, about 1.5 % above.
 * A signed-in page had 0.2 kB left on main (215.8 of 216 kB). The one viewer plays moments and vlogs beside
 * stories (#3081), and what turns a day's posts into the pieces it plays is asked before it opens, 0.5 kB; the
 * viewer itself loads when opened. The budget was 219 kB, about 1.5 % above what main had.
 * With what is said after an action in one table per area for both apps (`packages/core/src/<area>/answers.ts`, #3066),
 * the tables of the areas whose background features say something came with them; it is at 219.5 kB, and the budget
 * is 223 kB, about 1.5 % above that. The rest of the areas' tables took the heaviest page (the profile, which holds
 * nearly every area's cards) from under 1140 to 1140.7 kB; its budget is 1157 kB, about 1.5 % above.
 * ふりかえり (#3126) is an entry of the navigation, and the addresses its kinds had read the query of its page before
 * anything else of it is loaded: the root had almost nothing left of its 287 kB and is at 287.1 kB. Its budget is
 * 291 kB, about 1.5 % above.
 * The one voice session (#3168) is held by every signed-in page, since a call can ring on any of them and the
 * question between two rooms may be asked there: 0.9 kB over the two sessions it replaces, on 222.5 kB. LiveKit and
 * the choice of devices load when used. It is at 223.4 kB; its budget is 226 kB, about 1.2 % above.
 * What a community's plan changes in the kept plans when a push of it comes (#3157) is 0.1 kB more, in the background
 * feature that hears it; the budget stays.
 * Main had grown to 1157.0 kB on the heaviest route (`/me`), its whole budget; the voice session that
 * holds the camera, the shared screen and the calls (#3168) adds 0.6 kB. The budget is 1162 kB.
 * The tables both apps draw from are in `packages/core` (#3205). The root holds the modules it held
 * before (the same list in both builds' source maps); the bundler puts its frame, header and scrolling in
 * files of their own now, which pack less well: 291.3 kB (288.5 before). Its budget is 295 kB.
 * A hangout is a group with its voice room (#3201): who is asked into a group and what becomes of its room is pushed to
 * every signed-in page, 1.1 kB on 224.4 kB. What only a hangout's page needs loads with it. The budget is 229 kB,
 * about 1.5 % above.
 * A server that does not answer is no answer (#3050): the signed-in layout says so with `NotRead` where it cannot tell
 * who is there, and that cannot wait for code from the same server. It adds 2.0 kB to 227.3 kB; it is at 229.3 kB,
 * and the budget is 233 kB, about 1.5 % above.
 * Main had grown to 1161.8 kB on the heaviest route (`/me`), 0.2 kB under its budget; the icons and rules its cards
 * drew from now have files of their own in `packages/core` (#3205), 0.5 kB. The budget is 1178 kB, about 1.5 % above.
 * Main had grown to 295.0 kB for the root, its whole budget; that a video is being prepared is said where a failed read is
 * (#3050), some tens of bytes in what every page shares. The budget is 299 kB, about 1.5 % above.
 * Main had grown to 233.0 kB for a signed-in page, its whole budget, and a pull request that changed only a type on
 * the web failed on a few bytes of packing (#3319). The budget is 236.5 kB, about 1.5 % above.
 * Main had grown to 299.0 kB for the root, its whole budget; that a toast's button is heard as a link, and that a page's
 * question stands for what lies over it (#3050), is 0.1 kB in what every page shares. The budget is 303.5 kB, about
 * 1.5 % above.
 * A signed-in page had grown to 236.4 kB, its whole budget, by what was meant (30 December, #3050): words not sent yet
 * are kept wherever something is answered (#3434, #3444), work not saved is asked about (#3391), and a piece of news is
 * said once (#3429). The budget is 240 kB, about 1.5 % above.
 * Main had grown to 302.5 kB for the root. The notice of a new version is a card of its own, and pages have room at
 * their end for it (#3050): 1.2 kB, in what every page shares since the notice must show when the server no longer
 * has this build's files. It is at 303.7 kB, and the budget is 304.7 kB: the 1 kB of room to catch accidents is kept.
 * A signed-in page was at 239.0 kB of its 240 kB. That a story is on the stage again on the page it was left from (#3050)
 * has to be known as any page comes back, before the viewer itself is loaded: 1.4 kB. It is at 240.4 kB, and the budget
 * is 244 kB, about 1.5 % above.
 * The root was at its whole budget of 304.7 kB. A pull request about message requests (#3671) went over it by 61 bytes with
 * no module of its own in the root (other names of chunks compress otherwise), and what #3681 clears at a
 * sign-out is meant to be there: 0.7 kB. The root is at 305.4 kB, and the budget is 309 kB, about 1.2 % above.
 * The hub page was at 1193.9 kB of its 1195 kB. A mini app's card with buttons (#41) stands at its size from the first
 * frame, before anything is known of the mini app, so its face loads with every page of posts: about 3 kB with the
 * card's messages of the API and the names of chunks. What opens the mini app loads with the first card. The hub page
 * is at 1196.6 kB, and the budget is 1210 kB, about 1.1 % above.
 * The root had grown to its whole budget of 309 kB again. Where the toasts and a celebration's card hang under what a page
 * begins with (#3829) is in what every page shares, as the toasts are; no module came with it. The root is at 309.1 kB,
 * and the budget is 313 kB, about 1.3 % above.
 * `main` itself had passed the hub page's 1210 kB by 1 January 2027 (1210.0 kB, with no change but its own), by some
 * forty small changes to what both apps share (#3050): about 0.1 kB each, no module newly waited for. The root was at
 * 312.9 kB for the same reason. The budgets are 1223 kB and 317 kB, again about 1.1 % and 1.3 % above.
 * The map is the heaviest page. What friends are up to is on their pins and cards, a link opens it at the friends in a
 * room, and its camera has one rule for the room a sheet leaves (#3966): the lists of the school and the plans, which
 * took it to 1254.7 kB at first, load after the map, and what is left is meant. It is at 1226.0 kB, and the budget is
 * 1236 kB, about 0.8 % above.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const server = join(web, ".output/server");
const manifestFile = readdirSync(server).find((name) =>
  name.startsWith("_tanstack-start-manifest"),
);
if (!manifestFile) throw new Error("No build found: run `vite build` first.");
const { routes } = (await import(pathToFileURL(join(server, manifestFile)))).tsrStartManifest();

const sizes = new Map();
function gzipped(path) {
  if (!sizes.has(path)) {
    sizes.set(path, gzipSync(readFileSync(join(web, ".output/public", path))).length);
  }
  return sizes.get(path);
}

/** The files a route adds on top of its parent. */
function own(id) {
  const route = routes[id];
  return { js: route.preloads ?? [], css: route.css ?? [] };
}

const parents = new Map();
for (const [id, route] of Object.entries(routes)) {
  for (const child of route.children ?? []) parents.set(child, id);
}
function chain(id) {
  const ids = [];
  for (let at = id; at; at = parents.get(at)) ids.unshift(at);
  return ids;
}

function load(ids) {
  const js = new Set();
  const css = new Set();
  for (const id of ids) {
    for (const file of own(id).js) js.add(file);
    for (const file of own(id).css) css.add(file);
  }
  const sum = (files) => [...files].reduce((total, file) => total + gzipped(file), 0);
  return { files: js.size, js: sum(js), css: sum(css) };
}

/** A chunk and every chunk it imports statically. */
function closure(files) {
  const seen = new Set();
  const visit = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const code = readFileSync(join(web, ".output/public", file), "utf8");
    for (const [, name] of code.matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)) {
      visit(`/assets/${name}`);
    }
  };
  for (const file of files) visit(file);
  return seen;
}

// The chunks behind the `import.meta.glob` maps over `features/*/<file>`, as built: the
// signed-in layout's (`background.tsx`) and the hub page's (`hub-card.tsx`, `badges.ts`).
const assets = readdirSync(join(web, ".output/public/assets"))
  .filter((name) => name.endsWith(".js"))
  .map((name) => readFileSync(join(web, ".output/public/assets", name), "utf8"));
function globTargets(files) {
  const pattern = files.map((file) => file.replace(".", "\\.")).join("|");
  const entry = new RegExp(
    `"\\.\\./features/[^"/]+/(?:${pattern})":[^\`"']*[\`"']\\./([^\`"']+\\.js)[\`"']`,
    "g",
  );
  const targets = new Set();
  for (const code of assets) {
    for (const [, target] of code.matchAll(entry)) targets.add(`/assets/${target}`);
  }
  const expected = files
    .map(
      (file) =>
        readdirSync(join(web, "src/features")).filter((area) =>
          existsSync(join(web, "src/features", area, file)),
        ).length,
    )
    .reduce((a, b) => a + b, 0);
  if (targets.size !== expected) {
    throw new Error(
      `Found ${targets.size} chunks for features/*/{${files}} in the build, expected ${expected}: ` +
        "this script no longer reads the build right.",
    );
  }
  return targets;
}
const backgroundTargets = globTargets(["background.tsx"]);
// What a signed-in page loads on top of the root before it shows: the layout's own chunks and the
// background features'. Counted together: a chunk both need is the same download whichever of the
// two the build hangs it on.
const rootFiles = new Set(own("__root__").js);
const signedInFiles = [...new Set([...own("/_app").js, ...closure(backgroundTargets)])].filter(
  (file) => !rootFiles.has(file),
);
const signedIn = {
  files: signedInFiles.length,
  js: signedInFiles.reduce((total, file) => total + gzipped(file), 0),
  css: 0,
};

// The hub page fetches its cards and its tiles' badge sources with its own code: they count in its row.
const HUB = "/_app/me";
if (!routes[HUB]) throw new Error(`No route ${HUB} in the build: where did the hub go?`);
function withCards(id, row) {
  if (id !== HUB) return row;
  const page = new Set(chain(id).flatMap((at) => own(at).js));
  const cards = [...closure(globTargets(["hub-card.tsx", "badges.ts"]))].filter(
    (file) => !page.has(file) && !signedInFiles.includes(file),
  );
  return {
    ...row,
    files: row.files + cards.length,
    js: row.js + cards.reduce((total, file) => total + gzipped(file), 0),
  };
}

const leaves = Object.keys(routes).filter((id) => !routes[id].children?.length);
const rows = leaves
  .map((id) => withCards(id, { id, ...load(chain(id)) }))
  .sort((a, b) => b.js - a.js);
const root = load(["__root__"]);
const heaviest = rows[0];

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} kB`.padStart(9);
console.log(
  `${"route".padEnd(44)}${"files".padStart(6)}${"js gz".padStart(10)}${"css gz".padStart(10)}`,
);
for (const row of [
  { id: "every page (root)", ...root },
  { id: "signed in: layout and background", ...signedIn },
  ...rows,
]) {
  console.log(`${row.id.padEnd(44)}${String(row.files).padStart(6)} ${kb(row.js)} ${kb(row.css)}`);
}

const embedFolder = join(web, ".output/public/assets/embed");
const embedFiles = readdirSync(embedFolder).map((name) => `/assets/embed/${name}`);
const embedLoad = (names) =>
  names.reduce((total, name) => {
    const found = embedFiles.filter((file) => file.startsWith(`/assets/embed/${name}-`));
    if (found.length !== 1)
      throw new Error(`The embed's build has ${found.length} files "${name}".`);
    return total + gzipped(found[0]);
  }, 0);
const EMBED_FIRST = ["entry", "embed"];
const EMBED_PLAYED = [...EMBED_FIRST, "player", "hls"];
if (embedFiles.length !== EMBED_PLAYED.length)
  throw new Error(`The embed's build has files nobody counts: ${embedFiles.join(", ")}.`);
const embed = { first: embedLoad(EMBED_FIRST), played: embedLoad(EMBED_PLAYED) };
console.log(`\nembed on another site, js and css gz:`);
console.log(`  until it is played ${embed.first} bytes`);
console.log(`  played             ${embed.played} bytes`);

if (process.argv.includes("--check")) {
  const budget = JSON.parse(readFileSync(join(web, "startup-budget.json"), "utf8"));
  const over = [
    ["every page (root) js", root.js, budget.rootJsGzipKb],
    ["signed in: layout and background js", signedIn.js, budget.signedInJsGzipKb],
    [`heaviest route (${heaviest.id}) js`, heaviest.js, budget.routeJsGzipKb],
  ].filter(([, bytes, limit]) => bytes / 1024 > limit);
  for (const [what, bytes, limit] of over) {
    console.error(`over budget: ${what} is ${kb(bytes).trim()}, the budget is ${limit} kB`);
  }
  const embedOver = [
    ["an embed until it is played", embed.first, budget.embedGzipBytes],
    ["an embed that is played", embed.played, budget.embedPlayedGzipBytes],
  ].filter(([, bytes, limit]) => bytes > limit);
  for (const [what, bytes, limit] of embedOver) {
    console.error(`over budget: ${what} is ${bytes} bytes, the budget is ${limit} bytes`);
  }
  if (over.length || embedOver.length) process.exit(1);
  console.log("\nwithin startup-budget.json");
}
