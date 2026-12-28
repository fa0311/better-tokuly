# News recommender

Two offline experiments on news clicks, in the IDEA dataset shape (`articles.json`, `interactions.json`).
Neither connects to Tokuly's database.

- `train.py` fine-tunes a multilingual BERT on outlet, category and age. The feed can serve it as its optional
  reranker. It **loses** to popularity.
- `train_ranker.py` trains XGBoost on who reads what at that moment and on the titles. It **beats** popularity
  ([Results](#results)). Nothing serves it yet.

## Train

The data comes from `tokuly news-training-export`: only adults who consented, their latest click per
article since they said yes, a fresh random ID per reader per export, click times rounded to the UTC day.
It is still behavioural data. Keep the export and everything trained on it in a private directory outside
the repository, and never commit, upload or publish either without a separate review.

    private_root="$(mktemp -d)"
    tokuly news-training-export --out "$private_root/export"
    uv run --project tools/news-recommender --python 3.14 python tools/news-recommender/train.py \
      "$private_root/export" --dataset-source tokuly-opt-in-export --output "$private_root/model"

`train.py --help` lists the knobs (`--cpu`, `--model-revision`, sample sizes). Trainer picks CUDA, Apple MPS
or the CPU. The base model is pinned to a Hub commit; the revision is recorded in `metrics.json` with the
`--dataset-source` label, which the script does not verify.

The public benchmark is the same command on a checkout of
[Informfully/Datasets](https://github.com/Informfully/Datasets) (`IDEA/dataset`,
`--dataset-source informfully-idea`). IDEA is English UK news: its numbers say nothing about Japanese
feeds. Never mix the two sources in one run.

## Evaluate

Both split at one global moment and rank articles the reader had not opened, from the 500 newest at the time of
the read. They report MRR, Recall@10 and NDCG@10 beside three baselines on the same slates:

- **`popularity_so_far`**, the bar: how many readers opened the article before that moment.
- `popularity_at_cutoff`: how many did before the split. It gives every article that came out later 0, so it is
  easy to beat. The comparisons made before December 2026 (#845, #876) used this one alone.
- `feed_score_category_proxy`: the feed's formula on IDEA's categories.

IDEA's `None` and `test` are not read as categories: `test` marks articles its experiment put into the readers'
lists by hand.

`evaluate_serving.py <dataset> <model>` replays the serving shape instead: the feed order with its random
slots, then the rerank window. Both are offline approximations, not quality claims: the export's catalog is
only the clicked articles, and visibility filters and same-day ordering are not reproduced.

## Results

IDEA at `9a71a3e439daf3e0efc933b1927907235afa0575`, split at 2023-12-03 22:14 UTC, seed 42 (the ranker is the
mean of training seeds 42 to 44, which differ by 0.006 at most). MRR / Recall@10 / NDCG@10:

| | 200 readers, 50 articles | **All 469 readers, whole pool** | All 4,759 later reads, whole pool | 4,463 later reads, only what was shown |
|---|---|---|---|---|
| `train_ranker.py` | 0.755 / 0.970 / 0.808 | **0.417 / 0.755 / 0.487** | 0.329 / 0.722 / 0.411 | 0.267 / 0.671 / 0.344 |
| Popularity so far | 0.708 / 0.975 / 0.773 | 0.347 / 0.693 / 0.417 | 0.278 / 0.608 / 0.341 | 0.250 / 0.601 / 0.311 |
| Popularity at the cutoff | 0.197 / 0.455 / 0.238 | 0.076 / 0.162 / 0.088 | 0.044 / 0.107 / 0.050 | 0.249 / 0.671 / 0.327 |
| Feed-score proxy | 0.217 / 0.495 / 0.263 | 0.070 / 0.107 / 0.069 | 0.054 / 0.112 / 0.058 | 0.264 / 0.662 / 0.339 |
| `train.py` (BERT) | | 0.201 / 0.337 / 0.225 | | |

For all readers over the whole pool the ranker is ahead of popularity so far by 0.070 / 0.062 / 0.070 (95%
intervals over readers: 0.049 to 0.090, 0.028 to 0.097, 0.050 to 0.090).

**How far that carries:** each reader of IDEA was shown 26 articles a day out of some 700, and one of several lists.
Most of the lead is from telling which list a reader has, by who else opened the same articles. The last column
takes that away: there the ranker is still ahead of popularity, but hardly of the feed's own formula. IDEA is two
weeks of 592 readers in the UK.

    git clone https://github.com/Informfully/Datasets "$data"
    git -C "$data" checkout 9a71a3e439daf3e0efc933b1927907235afa0575
    uv run --project tools/news-recommender --python 3.14 python tools/news-recommender/train_ranker.py \
      "$data/IDEA/dataset" --output "$private_root/ranker"
    uv run --project tools/news-recommender --python 3.14 python tools/news-recommender/train.py \
      "$data/IDEA/dataset" --dataset-source informfully-idea --output "$private_root/model" \
      --max-train-positives 0 --max-valid-users 0 --validation-negatives 499 --batch-size 32

About ten minutes for the first and fifteen for the second on an RTX 3080 Ti.

## Serve

This is for the model of `train.py`.

Weights never go into the repository or an image:

    uv run --project tools/news-recommender --extra export --python 3.14 python tools/news-recommender/export_onnx.py \
      --model-dir "$private_root/model" --output <models dir>/news-ranker/<run>

The output holds `model.onnx`, `tokenizer.json` and `manifest.json` (feature schema and checksums). The
server ranks with it only when both `TOKULY_NEWS_RANKER_MODEL_DIR` and `TOKULY_NEWS_RANKER_MODEL_SHA256`
(`model_sha256` from the manifest) are set, so a swapped file is refused; the
directory is read by `tokuly models` alone (the `models` container). ONNX Runtime is loaded from
`TOKULY_NEWS_RANKER_ONNXRUNTIME`; it runs on the GPU when that build has CUDA, otherwise on the CPU, and
the log says which. To check an artifact:

    TOKULY_TEST_ONNXRUNTIME=<libonnxruntime.so> TOKULY_NEWS_RANKER_TEST_DIR=<run> TOKULY_NEWS_RANKER_TEST_SHA256=<sha> \
      cargo test -p tokuly-feed --lib a_trained_artifact -- --ignored --nocapture

## Licences

Informfully/Datasets is MIT and the [IDEA paper](https://ceur-ws.org/Vol-3898/paper1.pdf) CC BY 4.0: credit
both when reusing them. The base model,
[google-bert/bert-base-multilingual-cased](https://huggingface.co/google-bert/bert-base-multilingual-cased),
is Apache-2.0. The model of `train.py` sees outlet, category and article age only, never titles, URLs or account IDs.
`train_ranker.py` embeds titles and leads with
[intfloat/multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small) (MIT); XGBoost is Apache-2.0.

Not usable here, by their licence: MIND (research only), Globo's two datasets, NeMig (all CC BY-NC-SA).
