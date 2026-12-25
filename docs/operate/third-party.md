# Third-party software

## FFmpeg

The published `backend` image carries FFmpeg for video conversion, as a separate program: a
[BtbN FFmpeg-Builds](https://github.com/BtbN/FFmpeg-Builds) GPL build (the version and checksum are pinned in
`infra/docker/backend.Dockerfile`), which is **GPL-3.0-or-later**. Tokuly's own code stays
MIT, but redistributing the image brings the GPL's terms for the FFmpeg part: ship the licence text (in the image:
`/usr/share/doc/tokuly/FFMPEG-LICENSE.txt`) and say where the source is (the FFmpeg-Builds repository, which
names the sources of every library it links, and [ffmpeg.org](https://ffmpeg.org/download.html)).

A server that runs the binary without the image brings its own `ffmpeg` and `ffprobe` on `PATH`
(`TOKULY_MEDIA_FFMPEG_PATH`): version 6.1 or newer, with libx264, libopus and libwebp. The image has 9.1; the media tests
also run with Ubuntu's package.

The image also carries the VA-API drivers of Debian (`mesa-va-drivers`; on amd64 `intel-media-va-driver` and
`libmfx-gen1.2`), which video encoding on an Intel or AMD GPU uses; their licences are in `/usr/share/doc/` of the
image.

## Backups

The published `postgres` image, which also runs the backups, carries [restic](https://github.com/restic/restic)
(BSD-2-Clause) and [supercronic](https://github.com/aptible/supercronic) (MIT), their versions pinned in
`infra/postgres/Dockerfile`, and [pgBackRest](https://pgbackrest.org) (MIT) from the PostgreSQL project's packages; all
are separate programs, unmodified.

## Rust crates

`THIRD-PARTY-NOTICES.html` lists every crate in the server (`tokuly` binary and `backend` image) with name, version,
licence and source. It is in the release archives (server binaries and the self-host kit) and in the image under
`/usr/share/doc/tokuly/`, generated from `backend/Cargo.lock` by [cargo-about](https://github.com/EmbarkStudios/cargo-about)
(`tools/ci/third-party-notices.sh`). Crates under MPL-2.0 are used unmodified; their sources are on the crates.io
pages the list links.

## Stamp cut-out

「背景を消す」 uses an ONNX build of [BiRefNet](https://github.com/ZhengPeng7/BiRefNet) (MIT):
[onnx-community/BiRefNet-ONNX](https://huggingface.co/onnx-community/BiRefNet-ONNX) and
[BiRefNet_lite-ONNX](https://huggingface.co/onnx-community/BiRefNet_lite-ONNX), run by
[ONNX Runtime](https://github.com/microsoft/onnxruntime) (MIT). The `backend` image carries ONNX Runtime and NVIDIA's
CUDA and cuDNN runtime libraries (redistributable under NVIDIA's
[CUDA EULA](https://docs.nvidia.com/cuda/eula/) and the
[cuDNN SLA](https://docs.nvidia.com/deeplearning/cudnn/latest/reference/eula.html)); the model weights are not in the
image and download on first use ([`hardware.md`](hardware.md#gpu)).

## Screening of uploads

Uploads are scored by `image-safety-classifier-s` (MIT; its base, SwiftFormer, is Apache-2.0), run by the same ONNX
Runtime. The weights are not in the image: they download on first use, checked against a pinned SHA-256. Hashes are
PDQ, by the crate `pdqhash` (Apache-2.0). No list of hashes comes with Tokuly
([`moderation.md`](moderation.md#a-list-of-known-pictures)).

## Data

Time-zone boundaries come from [timezone-boundary-builder](https://github.com/evansiroky/timezone-boundary-builder)
(© OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)), embedded through the `tzf`
crates. Place and boundary data: [`backend/crates/geo/data/README.md`](../../backend/crates/geo/data/README.md).

The web and the app say while a new password is typed whether it is easy to guess, by
[zxcvbn-ts](https://github.com/zxcvbn-ts/zxcvbn) (MIT). Its word lists are Mark Burnett's ten million passwords (public
domain) and the EFF's [word lists for passphrases](https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases)
([CC BY 4.0](https://www.eff.org/copyright)).

## Dashboards

The PostgreSQL, Valkey and NATS dashboards of the `monitoring` profile come from the exporter projects (Apache-2.0 or
MIT); sources and licences are in [`infra/grafana/dashboards/Infrastructure/NOTICE.md`](../../infra/grafana/dashboards/Infrastructure/NOTICE.md).
