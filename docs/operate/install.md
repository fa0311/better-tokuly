# Installing a server

From nothing to a server people can sign up on. What each setting means beyond this page:
[`configuration.md`](configuration.md); how much machine it takes: [`hardware.md`](hardware.md).

## What you need

- A Linux machine with [Docker](https://docs.docker.com/engine/install/) and its Compose plugin, 2.24.4 or newer
  (`docker compose version`).
- Room for the map: 18 GB at the default detail, downloaded at the first start. `TOKULY_MAP_WORLD_MAXZOOM` in `.env`
  makes it smaller (11 is half of that; 6 is about 50 MB and shows countries, not streets).
- To try it on the same machine, nothing else. For other people, a domain name that leads to the machine, and these
  ports open in the firewall and forwarded in the router:

| Port | For |
|---|---|
| 80, 443 (TCP and UDP) | the site |
| 4433/UDP | live updates ([without it](configuration.md#live-updates-udp-port-4433) they take a slower way) |
| 9000 | uploads |
| 7880, 7881, 7882/UDP | calls and audio rooms |
| 8888, 8889, 8189/UDP | watching live streams, and streaming from the browser |
| 1935, 8890/UDP | streaming from OBS and other encoders |

## 1. Unpack

Take `tokuly-selfhost-<version>.tar.gz` from the [release](https://github.com/fa0311/better-tokuly/releases) and unpack
it where the server is to live; every command here runs in that folder. (A checkout of the repository works the
same way, with `TOKULY_VERSION` in `.env` set to a release or left at `edge`.)

```sh
tools/init-env.sh        # writes .env and config/tokuly.toml, with fresh secrets
```

## 2. The address

Skip this to try Tokuly at `http://localhost`.

With a domain, replace the lines of the same names in `.env` by these, with your name for `tokuly.example.com`. A name
in Japanese goes in as [its `xn--` spelling](configuration.md#a-domain-name-in-japanese-or-any-other-alphabet).

```sh
TOKULY_PUBLIC_URL=https://tokuly.example.com
TOKULY_SITE_ADDRESS=tokuly.example.com
TOKULY_S3_PUBLIC_ENDPOINT=https://tokuly.example.com:9000
TOKULY_LIVEKIT_PUBLIC_URL=wss://tokuly.example.com:7880
TOKULY_LIVE_PUBLIC_HOST=tokuly.example.com
TOKULY_LIVE_RTMP_URL=rtmp://tokuly.example.com:1935
TOKULY_LIVE_SRT_URL=srt://tokuly.example.com:8890
TOKULY_LIVE_WHIP_URL=https://tokuly.example.com:8889
TOKULY_LIVE_WHEP_URL=https://tokuly.example.com:8889
TOKULY_LIVE_HLS_URL=https://tokuly.example.com:8888
COMPOSE_FILE=compose.yaml:compose.https.yaml
```

Caddy, the web server in the stack, gets the certificate by itself and renews it. **The last line belongs to the
`https` ones**: it puts uploads, calls and live streams behind the same certificate. A page loaded over HTTPS may talk to
nothing without one, so with `http://` or `ws://` there the site opens, and no picture is uploaded and no call connects.
Another file of `COMPOSE_FILE` goes behind it (`compose.yaml:compose.https.yaml:compose.small.yaml`).

- A name that exists only in your network (`tokuly.internal`) gets its certificate from Caddy's own authority, which no
  browser knows. Each device has to trust its root:
  `docker compose cp edge:/data/caddy/pki/authorities/local/root.crt .`
- With a proxy or CDN of your own that brings the certificates, leave `compose.https.yaml` out and let the proxy
  serve these addresses too, under whatever names you give them; then read
  [behind a CDN](configuration.md#behind-a-cdn).

## 3. The first admin

Still in `.env`, uncomment `TOKULY_ADMIN_USER` and give it the mail address you will sign up with. That account becomes
the admin when its address is verified. Later admins, and an account that signed up before the line was there:

```sh
docker compose exec api tokuly promote-admin <email or handle>
```

## 4. Start

```sh
docker compose up -d
docker compose ps        # api, realtime, worker, media and models are healthy
```

The images take as long as your line needs. Then the site answers after a minute or two; the map stays empty until its
download is done (`docker compose logs -f tiles`).

Sign up at your address and open the link in the mail. Until `TOKULY_SMTP_URL` names a real mail server, the stack
keeps every mail to itself, and you read it at `http://localhost:8025` **on the server**. From your own computer:

```sh
ssh -L 8025:localhost:8025 <server>      # then open http://localhost:8025
```

The staff console is at `/admin`.

## Before you invite people

- **Mail**: `TOKULY_SMTP_URL` in `.env` and the sender in `config/tokuly.toml` (`mail_from` under `[core]`). Without it nobody else can
  verify an address or reset a password.
- **Backups** run every night into `./backups`. Keep a copy of `TOKULY_BACKUP_PASSWORD` elsewhere, and put the backups on
  another disk ([`backup.md`](backup.md)).
- **Coins**: a new `config/tokuly.toml` has `dev_provider = true`, with which everybody gets coins for free, and the log
  says so at every start. Set it to `false` for a server other people use
  ([selling coins](configuration.md#selling-coins-and-paying-out)). Nobody can buy coins then; everyone still gets the daily
  bonus (`TOKULY_WALLET_DAILY_BONUS_COINS`), and what they have is spent and given as before.
- **Terms, privacy policy and rules** are [yours to write](configuration.md#terms-privacy-policy-and-community-rules).
- **Secret talks** (end-to-end encrypted) are off; `e2ee_enabled = true` under `[chat]` in `config/tokuly.toml` turns them on.
- **Other servers** (Mastodon, Misskey) are off too: [federation](configuration.md#other-servers-federation).

After a change: `docker compose up -d` for `.env`, `docker compose restart api realtime worker media models` for
`config/tokuly.toml`.

Warnings and errors in the log of a first start, and which of them ask for something:
[`monitoring.md`](monitoring.md), "Lines to expect".
