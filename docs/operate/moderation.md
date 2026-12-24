# Screening of uploads, and appeals

Tokuly looks at every uploaded picture, and at frames of every uploaded video, before someone has to report it. What
is found becomes a case in the staff console (Moderation), and what is clear enough is also withheld until a moderator
decides. What the model finds counts only once the owner shows the picture to people they did not choose; until then
no moderator learns of it. A picture from the list of known ones counts at once. How it works, what waits for it and
what it does not cover: [`docs/domains/media.md`](../domains/media.md#screening).

It is on by default, runs in the `models` container on the GPU or the CPU ([numbers](hardware.md#screening)), and
sends nothing to anyone: the model runs on your server, and its weights are downloaded once (24 MB).

- **Files of other servers too.** With federation on, the pictures and videos of the posts, avatars and emoji that arrive
  are looked at the same way before anyone here sees them, and cases about them appear in the same list, with the
  file's address instead of an owner. A server that sends many can be limited or suspended.
- **Public uploads wait for it.** If `models` does not run, new public pictures and videos stay in processing and
  the alert `ScreeningStalled` fires and the console says so; they are worked off when it is back.
- **Off**: `TOKULY_MEDIA_SCREENING_DEVICE=off` (or `screening_device = "off"` under `[media]`), then restart the
  backend. Neither the hash list nor the model is used, what waited is shown, and the console says that it is off.
- **It is not a guarantee.** The model misses things and is wrong about others; it knows sexual and violent pictures
  and nothing else, and it does not estimate age. Reports stay as important as they were.

## Thresholds

Each category has two, from 0 to 1, changed in the console (Server settings) or in `tokuly.toml`; they count for what
is screened from then on.

| Setting | Default | From this score on, when it is shown openly |
|---|---|---|
| `TOKULY_MEDIA_SCREENING_SEXUAL_REVIEW` | 0.8 | a case is opened |
| `TOKULY_MEDIA_SCREENING_SEXUAL_HOLD` | 0.9 | it is refused, and withheld unless chosen people see it already |
| `TOKULY_MEDIA_SCREENING_VIOLENCE_REVIEW` | 0.6 | a case is opened |
| `TOKULY_MEDIA_SCREENING_VIOLENCE_HOLD` | 0.9 | it is refused, and withheld unless chosen people see it already |

The defaults were chosen on 5000 harmless everyday photographs (COCO val2017): 17 would have opened a case as sexual and 3
been withheld; 3 would have opened one as violent and none been withheld. How much of what should be found is found was
not measured here: the model's authors state 98 % accuracy over all categories and say that violent pictures were few
in its training. The model rarely says more than about 0.92, so a threshold of 0.95 finds nothing. A value above 1
withholds nothing.

## A list of known pictures

If an organisation gives you a list of hashes of known illegal pictures, Tokuly compares every upload with it, private
messages included. Tokuly ships no list and knows of none by itself: such lists are given out by organisations such as
NCMEC, the IWF or StopNCII, under their own terms.

- **Format**: a text file with one [PDQ](https://github.com/facebook/ThreatExchange/tree/main/pdq) hash a line, 64
  hexadecimal digits. What follows on the line after a comma or a space is ignored, as are empty lines and lines that
  begin with `#`. MD5 and PhotoDNA lists cannot be used.
- **Load it**, which replaces the list there was and is in force at once; the file does not have to be copied into a
  container:

  ```sh
  docker compose exec -T worker tokuly screening load - < list.txt
  docker compose exec worker tokuly screening status    # on or off, how many hashes, loaded when
  docker compose exec worker tokuly screening clear     # forget the list
  ```

- The list is kept in the database, so it is also in your backups. It is never logged, no API and no page of the console
  reads it back, and an error in the file names the line and not what is on it. Keep the file itself as the
  organisation asks, and delete it from the server after loading.

**A match** is withheld at once, wherever it was sent, and becomes the first case of the queue. The uploader is told
that the upload is being checked, like anyone whose upload is withheld, and not that it was a match. The console shows
the picture only when a moderator clicks, and the audit log keeps who did (`case.upload_viewed`); the law of your country may say who is allowed to look.

### What Tokuly keeps, and what you do

For a match Tokuly keeps the original file and what was made of it, its hash, the account, when it was uploaded, and the
content it was used in, as far as each still exists; for the account, what it always keeps (address, sign-ins with their
IP addresses for as long as [sessions](../domains/identity.md) are kept). They are not at a
public address once the content is gone; the case shows them. The files stay until
`TOKULY_MODERATION_EVIDENCE_DAYS` (default 90) after the case was closed, also when the content was removed or the
uploader deletes the account; the database and the store are then purged, and your backups keep them for as long as you
keep backups. An open case keeps them without a limit. If an authority or your law needs longer, raise the setting
before closing the case.

**Tokuly reports nothing to anyone.** Whether you must report a match, to whom and how fast depends on where you are:
decide it before you load a list, and do it yourself from the case. Do not copy the picture out of the server unless the
authority asks you to.

For other uploads the hash and the scores are kept as long as the upload, and go with it.

## What was uploaded before

Screening looks at new uploads only. To have the older ones looked at:

```sh
docker compose exec worker tokuly screening backfill                 # everything never screened, newest first
docker compose exec worker tokuly screening backfill --limit 10000   # only so many
docker compose exec worker tokuly screening backfill --again         # also what was: after a new list was loaded
```

It runs in batches behind new uploads, in the `models` container, whose log says how far it is. When the model cannot
be loaded it stops after a few attempts; start it again once `models` works. Nothing is hidden while it
waits; what is found is handled as if it were new, so expect cases. Try a `--limit` first.

## Appeals

Whoever is warned, suspended, loses content to a moderator or has it marked for adults only, or has an upload withheld,
can appeal once per decision:
from the notice, from Settings, or, when suspended, at the login form. Appeals wait in the staff console under Appeals.

- **Who answers**: another moderator than the one who decided. With a single moderator on the server, that one may
  answer their own decision, and the audit log says so. A second moderator is worth having for this alone.
- **How long**: `TOKULY_MODERATION_APPEAL_DAYS` (default 30, 1 to 365; `moderation_appeal_days` under `[admin]`, or the
  console). A change counts for decisions made from then on.
  Those from before the update that brought appeals have 30 days from their own date; what they removed does not come back.
- **What is kept for it**: removed notes, stories, comments, shorts, videos, community posts and uploads stay in the
  database and the store, visible to nobody, until that time is over or the appeal is answered. That includes pictures
  that matched a list. Then they are deleted, unless they are also evidence of a case (above).
- **Mail**: a suspended person learns the answer by mail, so mail has to work.

How it works, and what does not come back: [`docs/domains/admin.md`](../domains/admin.md#behaviour).
