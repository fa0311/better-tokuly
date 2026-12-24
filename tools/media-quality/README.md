# Measuring encoding quality

What the encoding settings give, in numbers: VMAF, bitrate, size and time of every rendition of six clips
(8 seconds of 2160p each) and five photos, through the real pipeline and with the server's own settings. Run it
by hand before changing a default of `[media]` that decides quality; CI never does.

1. An ffmpeg with `libvmaf`: the build the `backend` image pins (`infra/docker/backend.Dockerfile`) has it, most
   distributions' do not.
2. The material, about 1.5 GB in a directory outside the repository. [`sources.tsv`](sources.tsv) names each
   file's source, licence (CC0 or public domain) and SHA-256:

   ```sh
   FFMPEG=/path/to/ffmpeg tools/media-quality/fetch.sh ~/media-quality
   ```

3. The measurement, from `backend/`, with the development services up (`eval "$(../tools/dev/infra.sh env)"`):

   ```sh
   MEDIA_QUALITY_DIR=~/media-quality TOKULY_MEDIA_FFMPEG_PATH=/path/to/ffmpeg \
     cargo test -p tokuly-media --release --test media -- --ignored --nocapture measure::
   ```

Any `TOKULY_MEDIA_*` setting may be put in front to measure it: `TOKULY_MEDIA_VIDEO_ENCODER=cpu`,
`TOKULY_MEDIA_VIDEO_CRF=24`. Times only mean something on an idle machine: write the load next to them.
`MEDIA_QUALITY_SCORES=0` leaves out the scoring, which takes most of the run, when only times and sizes matter.

A clip is measured twice, as a story (`clip`) and as a long-form video (`long`); every rung is
compared with the source on a full screen, 1080p for the story and 2160p for the long video. Photos are compared as a 3x phone (1320 × 2868)
shows them, fitted to the screen and zoomed to twice that.
