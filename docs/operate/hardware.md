# Hardware

## Reference server

Tokuly's defaults (encoding quality, ML models, concurrency, storage quotas) target a server like this: 8 cores / 16
threads, 60 GB RAM, an RTX-class NVIDIA GPU, and a large HDD NAS for bulk data (media, recordings, map tiles, backups)
while the local SSD keeps databases and hot data. The GPU is the normal path for ML and encoding, the CPU the fallback.
Smaller servers turn the knobs below down: [memory](#memory) and [encoding quality](#encoding-quality).

## Disks

The databases need a fast disk, and the bulk data needs a large one that may be slow. Everything is a Docker volume
on Docker's own disk until `.env` names a directory for it:

| Data | Belongs on | Setting |
|---|---|---|
| PostgreSQL, Valkey, NATS, ClickHouse, the search index | the SSD (their volumes) | none |
| The media store: every uploaded file and its renditions | the bulk disk | `TOKULY_MEDIA_DIR` |
| Live recordings in progress | the bulk disk | `TOKULY_RECORDINGS_DIR` |
| Working files of transcodes: an original and its renditions while they are made | a local disk with room for the largest uploads; the bulk disk when the SSD is small | `TOKULY_SCRATCH_DIR` |
| Map tiles | the bulk disk | `TOKULY_MAP_DIR` |
| Backups | another disk or machine | [`backup.md`](backup.md) |

[`tools/data-dir.sh`](../../tools/data-dir.sh) moves the first three: it stops the stack, copies the volume into the
empty directory, compares the copy with the volume, writes the setting into `.env` and starts the stack again. The old
volume stays until you remove it.

```sh
tools/data-dir.sh media /mnt/nas/tokuly/media
tools/data-dir.sh recordings /mnt/nas/tokuly/recordings
tools/data-dir.sh scratch /mnt/nas/tokuly/scratch
```

- Name a directory inside the mount, not the mount point, and one directory per kind.
- The script leaves a marker file (`.tokuly-data`) in the directory. The storage, the worker and `media` look for it each
  time they start and refuse to start without it, with the reason in their log (`docker compose logs storage worker media`): a
  NAS that is not mounted is an empty directory, and files written there would fill the system disk and vanish
  from view when the NAS comes back. They start by themselves once the disk is there. A directory set in `.env` by
  hand needs the marker and the owner `10001:10001`.
- A slow NAS slows what reads from it and nothing else: uploads, transcodes and the first view of a file wait for
  it, while pages, timelines and chat come from the databases. A NAS that goes away while the stack runs fails
  uploads and media until it is back; the media server stops recording.
- To move a directory again, stop the stack, move the directory and change the setting.

## Memory

Every service in [`compose.yaml`](../../compose.yaml) has a memory limit (`mem_limit`); a service over its limit is
killed and restarted alone. When the machine itself runs short, the kernel picks PostgreSQL last (`oom_score_adj`).

The defaults are sized for the reference server with room beside them: the limits add up to about 33 GB, so a
development stack or other work fits on the same host. A machine with **4 to 8 GB** adds
[`compose.small.yaml`](../../compose.small.yaml), which holds the values that fit it:

```sh
# .env
COMPOSE_FILE=compose.yaml:compose.small.yaml
```

| Service | Default | `compose.small.yaml` |
|---|---|---|
| postgres | 6 GB (`shared_buffers` 2 GB, `work_mem` 16 MB) | 768 MB (256 MB, 4 MB) |
| media (FFmpeg: transcodes, clips; images) | 10 GB | 2 GB |
| worker (events and every other job) | 2 GB | 512 MB |
| models (screening, the cut-out, the news ranker) | 4 GB | 1.25 GB, 4 GB with `compose.gpu.yaml` |
| clickhouse | 3 GB, 8 threads and 1 GB per query | 768 MB, 2 threads and 256 MB |
| search (Meilisearch) | 2 GB, indexing with 1 GB and 4 threads | 384 MB, 128 MB and 1 thread |
| valkey | 1 GB (`maxmemory` 768 MB) | 256 MB (128 MB) |
| api / realtime / web | 1 GB / 512 MB / 512 MB | 384 / 256 / 256 MB |
| storage | 1 GB | 384 MB |
| nats, livekit, mediamtx | 512 MB each | 256 MB each |
| edge | 256 MB | 128 MB |

Each limit is a variable in `.env` (`POSTGRES_MEM_LIMIT`, `MEDIA_MEM_LIMIT`, …; the names are in `compose.yaml`),
with either file: a machine between the two sizes starts from `compose.small.yaml` and raises what it uses most,
PostgreSQL (`POSTGRES_SHARED_BUFFERS`, `POSTGRES_EFFECTIVE_CACHE_SIZE`, `POSTGRES_MEM_LIMIT`) and `media` first.

ClickHouse keeps itself to three quarters of its limit, and its caches to a part of that
(`infra/clickhouse/memory.xml`, `small.xml`). Its own diagnostics tables (`system.query_log` and the like) are off:
they would grow without anyone reading them.

Transcodes have a container of their own because they are what runs out of memory. The kernel ends the largest process,
which is ffmpeg: that video is tried again, three times in all, and then fails for its owner, who can upload it again. When it ends
the whole container, `media` starts again and takes its videos up after a few minutes. The worker goes on publishing
events, notifications and feeds meanwhile. With the limit just too low for a video, ffmpeg is not killed but
stands still at full load; it is ended after ten minutes (`ffmpeg got no further` in the log of `media`). The models
have one for the same reason: when `models` is killed, the cut-out that was running fails, the editors cut by colour
and new public uploads wait for their screening until it is back, and the API goes on.

The limits add up to more than a small machine's RAM: the services never all peak together. The `monitoring` profile
adds about 2.2 GB of limits (under 1 GB in use) and `observability` 2 GB; neither is in the budget
([`monitoring.md`](monitoring.md)).

- Valkey never evicts (`noeviction`): it also holds sign-in challenges, rate limits and locks, which nothing can rebuild.
  At `maxmemory` writes are refused and the server logs it.
- PostgreSQL connections are 20 each for api, realtime, worker and media (`TOKULY_DATABASE_MAX_CONNECTIONS`) and 4 for models; the rest is for
  `docker compose run` and backups.
- Find a service that was killed with
  `docker inspect --format '{{.State.OOMKilled}} {{.RestartCount}}' tokuly-<service>-1`; if it repeats, raise its limit
  in `.env` (variable names in `compose.yaml`).

## GPU

The media editor's 「背景を消す」 (in the stamp maker and after taking or choosing a picture anywhere) cuts the subject (pet, dish, thing, person) out of a photo with a segmentation
model ([BiRefNet](https://github.com/ZhengPeng7/BiRefNet), run by ONNX Runtime) in the `models` container.

1. Install the NVIDIA driver and the [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html) on the host.
2. Add `COMPOSE_FILE=compose.yaml:compose.gpu.yaml` to `.env` (after `compose.small.yaml`, when that is used) and
   run `docker compose up -d`.

[`compose.gpu.yaml`](../../compose.gpu.yaml) reserves the GPU for `models`, with a memory limit that fits the model and
CUDA also on a small machine, and for `media`, which encodes video on it ([below](#video-encoding)); with the `monitoring`
profile it also runs an exporter for the card, shown in the Infrastructure dashboard's GPU row
([`monitoring.md`](monitoring.md)). The `backend` image carries ONNX Runtime and the CUDA libraries; the model weights are downloaded on first use,
checked against a pinned SHA-256 and kept in the `stamp-models` volume.

`TOKULY_MEDIA_CUTOUT_DEVICE` is `gpu`, `cpu` or `off`. Without a GPU the editor cuts by colour; `cpu` runs a lighter model
at 10 to 50 seconds a photo, for servers that can spare the memory: `models` then holds 12.5 GB (measured) from the
first photo until the model is released, so set `MODELS_MEM_LIMIT=16g` with it. It does not fit under the default 4 GB:
the container is killed and the editor cuts by colour.

### Screening

Uploaded pictures and video frames are scored by a small model in the same container
([what for](moderation.md)): on the GPU where it can (`TOKULY_MEDIA_SCREENING_DEVICE=auto`), otherwise on the CPU, which is
enough for a small server. Measured with ONNX Runtime 1.32 on a machine that was doing other work:

| | RTX 3080 Ti | CPU (i7-10700, 16 threads) |
|---|---|---|
| Time per picture | about 15 ms | about 100 ms |
| Load after an idle time | 1 to 1.5 s | about 1 s |
| Memory while loaded | 258 MiB on the card, 1.2 GB of RAM (CUDA) | 0.6 GB of RAM |

A picture is one, a video at most 121. Hashing takes another 15 to 30 ms each, on the CPU.

### Video encoding

The `media` container encodes video (uploads of every kind, live clips) on the GPU when it has one, and with libx264 on the
CPU otherwise. Nothing is configured: when it starts it tries the hardware encoders of its ffmpeg with a
short trial encode, uses the first that works (NVIDIA NVENC, then Intel Quick Sync, then VAAPI on Intel or AMD) and
logs the choice once (`video encoder chosen`, with what was ruled out and why). Decoding and scaling stay on the CPU:
the card's scaler makes visibly rougher small renditions, and the encoder is what takes the time.

- **NVIDIA**: `compose.gpu.yaml`, as above.
- **Intel or AMD**: add [`compose.vaapi.yaml`](../../compose.vaapi.yaml) to `COMPOSE_FILE` and set
  `TOKULY_RENDER_GID` in `.env` to the group of the render node (`stat -c %g /dev/dri/renderD128`). Another node
  is named with `TOKULY_MEDIA_VAAPI_DEVICE`. Encoding on these was written from ffmpeg's documentation and has
  not run on such a card yet: the trial encode decides, and the log says what it found.
- **No GPU, or not wanted**: nothing to do; `TOKULY_MEDIA_VIDEO_ENCODER=cpu` forces libx264 on a machine that
  has one.

A card opens a limited number of encode sessions at a time, and every rung of a video is one. Encodes take theirs
from `TOKULY_MEDIA_GPU_ENCODE_SESSIONS` (default 8, what consumer NVIDIA drivers allow since 2024; 5 before, 3
before 2023) and wait their turn when none is free: they are not moved to the CPU, and the upload shows as
processing until its turn came. Lower the number when other programs encode on the same card. The videos
transcoded side by side (`TOKULY_MEDIA_VIDEO_CONCURRENCY`, default 2) share them evenly; one with more
rungs than its share is encoded in several passes. AV1 is encoded on the card only where it
has an AV1 encoder (NVIDIA RTX 40 and later, Intel Arc), and by libsvtav1 otherwise.

Videos above 1080p also get their renditions in AV1, for the browsers and phones that play it: the same picture in about
60% of the bytes. The H.264 ones stay for everyone else. AV1 is made after the video can be watched, and only while no
upload waits for a transcoder. `TOKULY_MEDIA_AV1=false` turns it off, `TOKULY_MEDIA_AV1_ABOVE` (1080) says from which
size on. What it adds for 10 seconds of 4K at 30 fps, all sizes together, on a busy machine with an RTX 5080 and 20 cores:

| | Time | Storage | Memory |
|---|---|---|---|
| H.264 on the card, before the video can be watched | 17 s | 75 MB | |
| AV1 on the card, afterwards | 15 s | 46 MB more | |
| AV1 by libsvtav1, afterwards | 43 s (150 s of one core) | 44 MB more | 3.3 GB |

Should the encoder stop working while the server runs (a driver update without a restart of the containers), the
container switches to libx264 until it is restarted and logs one error
(`the hardware video encoder stopped working`).

| Metric | Says |
|---|---|
| `tokuly.media.video_encoder` | which encoder is in use, by `codec` (`h264`, `av1`): `encoder` is `nvenc`, `qsv`, `vaapi` or `cpu` |
| `tokuly.media.gpu_encode.waiting` | encodes waiting for a session on the GPU now |
| `tokuly.media.gpu_encode.wait_duration` | how long encodes waited for one |
| `tokuly.media.video_encodes` | hardware encodes by `outcome`: `ok`, `retried` (succeeded after waiting or another try), `failed` |

### Live streams

While a stream is on air, `media` makes lower qualities of it (720p, 480p and 240p of a 1080p stream) for viewers whose
connection is too slow for what the streamer sends. It uses the encoder chosen above. Each is made once, however many watch.

What one 1080p stream costs with all three, measured on a busy machine with 20 cores and an RTX 5080 (water and
leaves at 6 Mbps, a hard picture):

| | CPU | RAM | On the card |
|---|---|---|---|
| On the GPU, 30 fps | 0.4 of a core (decoding and scaling) | 450 MB | 3 encode sessions, about 0.6 GB |
| On the GPU, 60 fps | 0.8 of a core | 450 MB | the same |
| On the CPU, 30 fps | 0.7 of a core | 140 MB | |
| On the CPU, 60 fps | 1 core | 140 MB | |

Ten 30 fps streams at once on that machine's CPU, seven cores in all, kept up. The lower qualities reach the viewer 0.1 seconds
after the source would, and take up to 3.6 Mbps between `media` and `mediamtx`.

| Setting | Default | `compose.small.yaml` | |
|---|---|---|---|
| `TOKULY_LIVE_LADDER_STREAMS` | 2 | 0 | streams at once in each `media` container; further ones have their own quality alone until one ends. 0 turns it off |
| `TOKULY_LIVE_LADDER` | `720:2200,480:1000,240:350` | the same | the qualities, `<height>:<kbps>`; those as high as the stream or higher are left out |

- On a GPU, live streams use the sessions `TOKULY_MEDIA_GPU_ENCODE_SESSIONS` leaves beside one upload: 4 of the default
  8. One 1080p stream fits; the next is made on the CPU. Raise the number on a card without the driver's limit.
- Uploads and live streams share the CPU of `media`. A machine of 4 cores that broadcasts often sets
  `TOKULY_LIVE_LADDER_STREAMS` to 1, or keeps it at 0.
- With it on, HLS passes through `api`, which then carries what viewers watch; with 0 it goes from `mediamtx` to
  the viewer directly.
- The stream itself is not touched: the recording, clips and WebRTC have the quality the streamer sends.
- **A recording whose picture is ahead of the sound, or missing for a while at the start**, comes from a program that
  sends over WHIP and whose sound left before its picture: a fault of MediaMTX
  ([issue 6701](https://github.com/bluenviron/mediamtx/issues/6701), open with 1.23.0; `received too late, discarding`
  in the log of `mediamtx` when the picture was more than five seconds late). Tokuly's own pages and apps wait up to eight seconds for the picture.
  Sending over RTMP instead did not show it; else end the connection of the program and start it again.

### Encoding quality

The defaults make videos and photos look as good as people know them from other services on a current phone, and
cost the CPU time, GPU time and storage of the reference server. `compose.small.yaml` sets the values of a small
one; without it, set them in `config/tokuly.toml` or `.env`:

| Setting | Default | `compose.small.yaml` | What it costs |
|---|---|---|---|
| `TOKULY_MEDIA_MAX_VIDEO_RESOLUTION` | 2160 | 1080 | most of the time and storage of long-form videos from 4K sources |
| `TOKULY_MEDIA_X264_PRESET` | `medium` | `veryfast` | CPU time |
| `TOKULY_MEDIA_VIDEO_MAX_KBPS` | 10000 | 5000 | storage of videos with much motion |
| `TOKULY_MEDIA_VIDEO_CONCURRENCY` | 2 | 1 | memory and CPU of a second transcode; with 1, a story waits behind a long video |
| `TOKULY_MEDIA_FFMPEG_THREADS` | 0, all cores | 2 per rendition | memory: each thread holds frames; on 4 to 8 cores 2 are as fast |
| `TOKULY_MEDIA_IMAGE_CONCURRENCY` | 4 | 1 | memory: a 64-megapixel photo takes half a gigabyte while it is processed |
| `TOKULY_MEDIA_MAX_PHOTO_EDGE`, `TOKULY_MEDIA_PHOTO_QUALITY` | 3072, 88 | 2048, 82 | more than half the storage of photos |
| `TOKULY_MEDIA_MAX_CLIP_MB`, `TOKULY_MEDIA_MAX_SHORT_MB`, `TOKULY_MEDIA_MAX_IMAGE_MB` | 1024, 2048, 50 | 200, 1024, 25 | scratch space and upload traffic |
| `TOKULY_MEDIA_DAILY_UPLOAD_GB`, `TOKULY_MEDIA_MAX_UNUSED_GB` | 100, 200 | 50, 100 | what one account may store in a day, and without publishing it |

`TOKULY_MEDIA_DAILY_TRANSCODE_MINUTES` (720 with either file) bounds what one account's uploads grow into: a minute
encoded up to 2160p counts as four, so it is three hours of 4K a day, or twelve of 1080p. A 4K video that no longer
fits is encoded up to 1080p.

Where the CPU encodes, long-form videos stop at 1080p; a server with many cores and no GPU raises
`TOKULY_MEDIA_MAX_CPU_VIDEO_RESOLUTION`: 1440p takes twice the time and memory of 1080p, 2160p four times the time.

To go lower than the small values: `TOKULY_MEDIA_MAX_CLIP_RESOLUTION=720` (stories, shorts, note and chat videos; 1080
by default) and `TOKULY_MEDIA_VIDEO_CRF=24` (22 by default; higher is smaller and rougher).

What a minute of ordinary 30 fps video takes, all its renditions together (measured on 8 cores / 16 threads that were
busy with other work, so an idle server is faster):

| | Storage | Time on an RTX-class GPU | Time on the CPU | Memory |
|---|---|---|---|---|
| Up to 1080p, 1080p source (a clip plays after 9 s, 26 s on the CPU) | 100 MB, 55 MB more for a clip's MP4 | 25 s | 90 s | 1.8 GB |
| Up to 1080p, 4K source | the same | 60 s | 100 to 120 s | 2.3 GB |
| Up to 2160p (4K source) | 380 MB; 490 MB at the bitrate ceilings | 85 s | 400 s | 4.6 GB, 7.2 GB on the CPU |
| The small values, up to 1080p, 4K source | 65 MB | 60 s | 70 s | 1.8 GB |

[`tools/media-quality`](../../tools/media-quality/README.md) measures any set of these settings on public clips and
photos. A change applies to what is uploaded after it.

### Encoding older videos again

A release that changes how videos are encoded says so in its notes. What was uploaded before keeps its renditions until
you ask for new ones, made from the originals:

```sh
docker compose exec worker tokuly reprocess start                      # every video of an older release, newest first
docker compose exec worker tokuly reprocess start --above 1080         # only those of 1440p and 4K
docker compose exec worker tokuly reprocess start --before 2026-12-01  # only those uploaded before that day (UTC)
docker compose exec worker tokuly reprocess status                     # how many wait and run
docker compose exec worker tokuly reprocess stop                       # take back what is not done
```

`media` does it behind every upload, `TOKULY_MEDIA_LONG_TRANSCODES` (default 1) at a time; the waiting ones survive a restart, and
`start` can be repeated. A video plays on all the while, and its links stay the same. One that fails three times keeps
the renditions it has (the log of `media` names it). A video that is being encoded again gives its transcoder to an upload that found none
free for ten seconds, and starts from its beginning later: hours of 4K on a server that is always busy may never
get through, so start those when it is quiet. The old renditions are deleted a day later: until then the disk holds both.

Per thousand videos of one minute, one at a time, worked out from clips of 10 and 40 seconds on the machine above:

| | Time | Disk needed for the first day |
|---|---|---|
| 1080p | about 10 hours | 140 GB |
| 4K, with AV1 | about 45 hours | 740 GB |

It is about half the length of a 1080p video and three times that of a 4K one, so multiply by your own lengths.

### What stays in GPU memory

A model is loaded on its first use and released after `TOKULY_MODEL_IDLE_SECONDS` (default 300) without one, so
between uses the card is free for video encoding and everything else. A use that comes while the model is
released loads it again.

| Model | Loaded | While loaded |
|---|---|---|
| The cut-out | on the first 「背景を消す」 after an idle time; that request waits a few seconds longer | 0.8 GB between cut-outs, 3.9 GB during one (a quarter of a second) |
| Screening | on the first upload after an idle time | 258 MiB |
| The news ranker, when configured | on the first recommended list; lists asked for during the load are ranked without it | not measured |

The cut-out (BiRefNet at 1024 × 1024 in half precision), measured with ONNX Runtime 1.32 on an RTX 3080 Ti that
had 4.0 to 4.8 GB free (other processes held the rest), the process's whole GPU memory with the CUDA context:

| | MiB |
|---|---|
| Peak, during the load's first run and during every cut-out | 3866 |
| Between cut-outs, while loaded | 792 |
| After release | 264 |

The load takes 5 to 7 seconds, a cut-out with the model loaded half a second. The peak is the limit
`TOKULY_MEDIA_CUTOUT_GPU_MEMORY_MIB` (default 3584) and the context: the model's working memory is taken for each
cut-out and given back after it, and it does not run in less than 3488. Without a limit (`0`) it takes up to 4376 MiB.
On a card with room to spare the numbers have not been read: after a deploy, `nvidia-smi` after the start, after a
cut-out and six minutes later should show nothing, 792 MiB and 264 MiB for `models`.

After its models are released a process keeps the CUDA context ONNX Runtime opened (the 264 MiB above). A process
that never loaded a model on the GPU holds nothing.

- `TOKULY_MODEL_KEEP_LOADED=true` keeps every model from its first use on (and loads the cut-out when the server
  starts), for a server whose GPU does nothing else.
- A GPU without room fails the load: the cut-out answers `CUTOUT_UNAVAILABLE` and the editors cut by colour, and it is
  tried again a minute later; the news ranker runs on the CPU instead. The log line says so with the memory that was
  free (`model could not be loaded: not enough GPU memory`, `gpu_free_mib`), and `tokuly.model.loads` counts it
  with the outcome `out_of_gpu_memory`. A card that fills up while the cut-out is loaded fails that one cut-out the
  same way (`cut-out failed: not enough GPU memory`).
- Loads, releases, the time each load took and the GPU memory each model holds are logged and exported as
  `tokuly.model.loads`, `tokuly.model.releases`, `tokuly.model.load_duration` and `tokuly.model.gpu_memory`
  ([monitoring](monitoring.md)).
