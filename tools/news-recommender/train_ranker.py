#!/usr/bin/env python3
"""Train a gradient-boosted ranker on what readers opened: who reads what now, and what each reader likes.

The counterpart of `train.py`: the same split, slates and baselines, another model. For every article a reader could be
shown it takes what a server knows at that moment, nothing from later:

- how many opened it, in the last hours and in all;
- how many of those are readers who lately opened the same articles as this one;
- how near its title is to what this reader opened, and to what many opened and this one did not (multilingual sentence
  embeddings, used as they are).

XGBoost weighs them (`rank:ndcg`).
"""

from __future__ import annotations

import argparse
import json
import random
from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
import train as data
import xgboost
from sentence_transformers import SentenceTransformer

ENCODER = "intfloat/multilingual-e5-small"
ENCODER_REVISION = "614241f622f53c4eeff9890bdc4f31cfecc418b3"
HOUR = 3600.0
READ_WINDOWS_HOURS = (1, 3, 6, 24)
# Half-life in hours of a shared read, and how much more the closest readers count than the others.
CO_READERS = ((12, 3), (24, 2), (24, 3), (48, 3))
CO_READ_WINDOW_HOURS = 168
RECENT_HISTORY = 20
# An article this many opened and the reader did not, over a day after it came out, was passed over.
PASSED_OVER_READERS = 12
RIDGE = 1.0
# Rows of a training query: what it opened, the most read of the rest, and a sample.
MOST_READ_NEGATIVES = 60
SAMPLED_NEGATIVES = 40
PARAMETERS = {
    "objective": "rank:ndcg",
    "tree_method": "hist",
    "eta": 0.05,
    "max_depth": 4,
    "min_child_weight": 20,
    "subsample": 0.8,
    "colsample_bytree": 0.6,
}
ROUNDS = 300
BOOTSTRAP_ROUNDS = 2000


def ranks(values: np.ndarray) -> np.ndarray:
    """0 for the largest; equal values share a rank."""
    return np.unique(-values, return_inverse=True)[1] / max(len(values), 1)


def names_and_directions() -> tuple[list[str], list[int]]:
    """The features in their order, and whether more of one may only help (1), only harm (-1), or either (0)."""
    reads = [f"reads_{hours}h" for hours in READ_WINDOWS_HOURS] + ["reads", "reads_24h_share"]
    near = [f"co_readers_{half_life}h_{power}" for half_life, power in CO_READERS]
    ranked = ["reads_24h_rank", "reads_rank", *(f"{name}_rank" for name in near)]
    either = ["age_bucket", "hour_of_day", "history_length", "near_history_max", "near_history_mean", "near_last_five"]
    either += ["near_most_read", "near_passed_over", "category_lift", "outlet_lift", "taste", "taste_rank"]
    return reads + near + ranked + either, [1] * len(reads + near) + [-1] * len(ranked) + [0] * len(either)


class Features:
    def __init__(self, articles: dict[str, data.Article], sequences, catalog: data.Catalog, embeddings: np.ndarray, device):
        self.articles, self.catalog = articles, catalog
        self.index = {article_id: position for position, article_id in enumerate(catalog.ids)}
        self.readers = {user_id: position for position, user_id in enumerate(sorted(sequences))}
        first_read = np.full((len(self.readers), len(catalog.ids)), np.inf)
        for user_id, events in sequences.items():
            for event in events:
                cell = self.readers[user_id], self.index[event.article_id]
                first_read[cell] = min(first_read[cell], event.occurred_at)
        self.first_read = torch.tensor(first_read, device=device, dtype=torch.float64)
        self.published = np.array(catalog.times)
        self.published_on_device = torch.tensor(self.published, device=device)
        centred = embeddings - embeddings.mean(0)
        self.embeddings = centred / np.linalg.norm(centred, axis=1, keepdims=True)
        self.outlets = self.numbered([articles[article_id].outlet for article_id in catalog.ids])
        self.categories = self.numbered([next(iter(articles[article_id].categories), "") for article_id in catalog.ids])

    @staticmethod
    def numbered(names: list[str]) -> np.ndarray:
        return np.unique(names, return_inverse=True)[1]

    def of(self, query: data.Query, slate: list[str]) -> np.ndarray:
        """One row per article of the slate. The ranks are among the slate."""
        at, me = query.available_at, self.readers[query.user_id]
        columns = np.array([self.index[article_id] for article_id in slate])
        history = np.array([self.index[article_id] for article_id in query.history])
        first_read = self.first_read
        of_slate = first_read[:, torch.as_tensor(columns, device=first_read.device)]
        opened = of_slate < at
        numpy = lambda tensor: tensor.double().cpu().numpy()  # noqa: E731

        reads = [numpy((opened & (of_slate >= at - hours * HOUR)).sum(0)) for hours in READ_WINDOWS_HOURS]
        last_day, in_all = reads[-1], numpy(opened.sum(0))

        # Readers who opened the same articles lately; one that everybody opened says little.
        lately = (first_read < at) & (first_read >= at - CO_READ_WINDOW_HOURS * HOUR)
        shared = (lately & lately[me]).double() / torch.log1p(lately.sum(0) + 1.0)
        hours_ago = (at - first_read[me].clamp(max=at)) / HOUR
        near = []
        for half_life, power in CO_READERS:
            closeness = (shared * 0.5 ** (hours_ago / half_life)).sum(1)
            closeness[me] = 0
            closeness = closeness**power
            near.append(numpy((closeness[:, None] * opened).sum(0) / (closeness.sum() + 1e-9)))

        text = self.embeddings
        to_history = (text[columns] @ text[history].T)[:, -RECENT_HISTORY:]
        most_read = columns[np.argsort(-last_day, kind="stable")[:15]]
        passed_over = numpy(
            ((first_read < at).sum(0) >= PASSED_OVER_READERS)
            & (first_read[me] >= at)
            & (self.published_on_device >= first_read[me].min() - 24 * HOUR)
            & (self.published_on_device < at - 24 * HOUR)
        ).nonzero()[0]
        lifts = [self.lift(kind, columns, history, passed_over) for kind in (self.categories, self.outlets)]
        taste = self.taste(columns, history, passed_over)
        size = len(slate)
        rows = [
            *reads,
            in_all,
            last_day / (last_day.sum() + 1),
            *near,
            ranks(last_day),
            ranks(in_all),
            *map(ranks, near),
            # Not the exact age: by the hour an article came out, IDEA tells what its experiment showed by hand.
            np.digitize((at - self.published[columns]) / HOUR, (6, 24, 72, 168)),
            np.full(size, at % (24 * HOUR) // HOUR),
            np.full(size, len(history)),
            to_history.max(1),
            to_history.mean(1),
            to_history[:, -5:].mean(1),
            text[columns] @ text[most_read].mean(0),
            (text[columns] @ text[passed_over].T).mean(1) if len(passed_over) else np.zeros(size),
            *lifts,
            taste,
            ranks(taste),
        ]
        return np.stack(rows, 1).astype(np.float32)

    @staticmethod
    def lift(kind: np.ndarray, columns: np.ndarray, history: np.ndarray, passed_over: np.ndarray, prior: float = 5.0):
        """How much more of its kind the reader opens than of everything."""
        opened = (kind[history][None] == kind[columns][:, None]).sum(1)
        passed = (kind[passed_over][None] == kind[columns][:, None]).sum(1)
        usual = len(history) / (len(history) + len(passed_over))
        return (opened + prior * usual) / (opened + passed + prior) / usual

    def taste(self, columns: np.ndarray, history: np.ndarray, passed_over: np.ndarray) -> np.ndarray:
        """A ridge regression on the titles of what this reader opened against what they passed over."""
        if len(passed_over) < 5:
            return np.zeros(len(columns))
        known = self.embeddings[np.r_[history, passed_over]]
        labels = np.r_[np.ones(len(history)), np.full(len(passed_over), -len(history) / len(passed_over))]
        weights = np.linalg.solve(known @ known.T + RIDGE * np.eye(len(known)), labels)
        return self.embeddings[columns] @ known.T @ weights


@dataclass
class Slates:
    """Slates to rank, and the features of their articles in the same order."""

    examples: list[data.Example]
    features: np.ndarray
    readers: np.ndarray


def training_rows(features: Features, queries: list[data.Query], rng: random.Random):
    rows, labels, groups = [], [], []
    for group, query in enumerate(queries):
        # The ranks are among the whole pool, as when it is ranked; then only some rows are kept.
        matrix = features.of(query, [*query.targets, *unread(features.catalog, query)])
        opened = len(query.targets)
        last_day = matrix[:, len(READ_WINDOWS_HOURS) - 1]
        rest = [row for row in np.argsort(-last_day, kind="stable") if row >= opened]
        sampled = rest[MOST_READ_NEGATIVES:]
        kept = [*range(opened), *rest[:MOST_READ_NEGATIVES], *rng.sample(sampled, min(SAMPLED_NEGATIVES, len(sampled)))]
        rows.append(matrix[kept])
        labels += [1] * opened + [0] * (len(kept) - opened)
        groups += [group] * len(kept)
    return xgboost.DMatrix(np.concatenate(rows), labels, qid=groups)


def unread(catalog: data.Catalog, query: data.Query) -> list[str]:
    return [article_id for article_id in catalog.pool_at(query.available_at) if article_id not in query.consumed]


def slates_of(features: Features, queries: list[data.Query], examples: list[data.Example]) -> Slates:
    by_group: dict[int, list[str]] = defaultdict(list)
    for example in examples:
        by_group[example.group].append(example.article_id)
    readers = np.array([features.readers[queries[group].user_id] for group in by_group])
    rows = []
    for group, slate in by_group.items():
        whole = list(dict.fromkeys([*slate, *unread(features.catalog, queries[group])]))
        rows.append(features.of(queries[group], whole)[: len(slate)])
    return Slates(examples, np.concatenate(rows), readers)


def shown_lists(path: Path, articles: dict[str, data.Article]) -> dict[str, dict[float, list[str]]]:
    lists: dict[str, dict[float, list[str]]] = defaultdict(lambda: defaultdict(list))
    for row in data.read_json(path):
        if row["articleId"] in articles:
            lists[row["informfully_id"]][data.timestamp(row["createdAt"])].append(row["articleId"])
    return lists


def compare(slates: Slates, scores: list[np.ndarray], popularity, seed: int) -> dict:
    """The model (its mean over the training seeds) beside the baselines, and its distance from popularity with a 95%
    interval over the readers."""
    runs = [data.metrics_per_query(slates.examples, one.tolist()) for one in scores]
    model = {name: torch.stack([run[name] for run in runs]).mean(0) for name in runs[0]}
    popular = data.metrics_per_query(slates.examples, [float(example.clicks_so_far) for example in slates.examples])
    rng = np.random.default_rng(seed)
    readers, reader_of = np.unique(slates.readers, return_inverse=True)
    counts = np.bincount(reader_of)
    draws = rng.integers(len(readers), size=(BOOTSTRAP_ROUNDS, len(readers)))
    ahead = {}
    for name, values in model.items():
        sums = np.bincount(reader_of, (values - popular[name]).numpy())
        means = sums[draws].sum(1) / counts[draws].sum(1)
        ahead[name] = [float(value) for value in (sums.sum() / counts.sum(), *np.quantile(means, (0.025, 0.975)))]
    return {
        "queries": len(slates.readers),
        "readers": len(readers),
        "articles_per_slate": len(slates.examples) / len(slates.readers),
        "model": {name: float(values.mean()) for name, values in model.items()},
        "model_by_training_seed": [{name: float(values.mean()) for name, values in run.items()} for run in runs],
        **data.baselines(slates.examples, popularity),
        "model_minus_popularity_so_far_with_95_percent_interval": ahead,
    }


def titles(path: Path) -> dict[str, str]:
    return {
        str(row.get("articleId")): f"passage: {row.get('title') or ''}. {row.get('lead') or ''}" for row in data.read_json(path)
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("dataset_dir", type=Path, help="articles.json with titles, interactions.json, and recommendations.json if there is one")
    parser.add_argument("--output", type=Path, required=True, help="where the model and metrics.json go, outside the repository")
    parser.add_argument("--validation-fraction", type=float, default=0.2)
    parser.add_argument("--seed", type=int, default=42, help="of the slates; the model is trained with it and the next ones")
    parser.add_argument("--training-seeds", type=int, default=3)
    parser.add_argument("--threads", type=int, default=4)
    parser.add_argument("--cpu", action="store_true")
    args = parser.parse_args()
    torch.set_num_threads(args.threads)
    device = "cuda" if torch.cuda.is_available() and not args.cpu else "cpu"

    articles = data.read_articles(args.dataset_dir / "articles.json")
    sequences = data.read_sequences(args.dataset_dir / "interactions.json", articles)
    catalog = data.Catalog(articles)
    text = titles(args.dataset_dir / "articles.json")
    encoder = SentenceTransformer(ENCODER, revision=ENCODER_REVISION, device=device)
    embeddings = encoder.encode([text[article_id] for article_id in catalog.ids], batch_size=128, normalize_embeddings=True)
    del encoder
    features = Features(articles, sequences, catalog, embeddings, device)
    reads = data.first_reads(sequences)
    half_life = data.DEFAULT_AFFINITY_HALF_LIFE_DAYS

    evaluations: dict[str, Slates] = {}
    # The slates of `train.py` with its defaults: 200 readers, 49 other articles (what it trains on is drawn first, from the same
    # seed). Then all readers, against everything they could get.
    for name, readers, negatives in (("200_readers_50_articles", 200, 49), ("all_readers_whole_pool", 0, data.SERVING_POOL_SIZE)):
        _, examples, split = data.build_examples(
            sequences,
            articles,
            max_history=RECENT_HISTORY,
            max_train_positives=3000,
            max_valid_users=readers,
            negatives_per_positive=4,
            validation_negatives=negatives,
            validation_fraction=args.validation_fraction,
            seed=args.seed,
        )
        evaluations[name] = slates_of(features, split.validation, examples)

    def slates(queries: list[data.Query], candidates: list[list[str]]) -> Slates:
        examples = [
            example
            for group, (query, ids) in enumerate(zip(queries, candidates, strict=True))
            for example in data.pairs(query, [(one, int(one in query.targets)) for one in ids], group, articles, reads, 1, half_life)
        ]
        return slates_of(features, queries, examples)

    every = data.split_queries(sequences, catalog, args.validation_fraction, first_only=False)
    pools = [[*query.targets, *unread(catalog, query)] for query in every.validation]
    evaluations["every_later_read_whole_pool"] = slates(every.validation, pools)
    lists_path = args.dataset_dir / "recommendations.json"
    if lists_path.exists():
        # Only what the reader was shown that day: here nothing is won by guessing what was shown.
        lists, queries, candidates = shown_lists(lists_path, articles), [], []
        for query in every.validation:
            before = [at for at in lists[query.user_id] if at <= query.available_at]
            shown = lists[query.user_id][max(before)] if before else []
            if set(query.targets) <= set(shown):
                queries.append(query)
                candidates.append([one for one in shown if one not in query.consumed or one in query.targets])
        evaluations["every_later_read_shown_list"] = slates(queries, candidates)

    training = training_rows(features, every.training, random.Random(args.seed))
    names, directions = names_and_directions()
    args.output.mkdir(parents=True, exist_ok=True)
    scores: dict[str, list[np.ndarray]] = defaultdict(list)
    for seed in range(args.seed, args.seed + args.training_seeds):
        parameters = PARAMETERS | {
            "device": device,
            "seed": seed,
            "nthread": args.threads,
            "monotone_constraints": tuple(directions),
        }
        model = xgboost.train(parameters, training, ROUNDS)
        for name, one in evaluations.items():
            scores[name].append(model.predict(xgboost.DMatrix(one.features)))
        if seed == args.seed:
            model.feature_names = names
            model.save_model(args.output / "ranker.json")
            gains = model.get_score(importance_type="total_gain")

    report = {
        "encoder": ENCODER,
        "encoder_revision": ENCODER_REVISION,
        "device": device,
        "seed": args.seed,
        "training_seeds": args.training_seeds,
        "validation_cutoff_utc": datetime.fromtimestamp(every.cutoff, timezone.utc).isoformat(),
        "training_queries": len(every.training),
        "training_rows": training.num_row(),
        "gain_by_feature": dict(sorted(gains.items(), key=lambda item: -item[1])),
        "evaluations": {
            name: compare(one, scores[name], every.popularity, args.seed) for name, one in evaluations.items()
        },
    }
    (args.output / "metrics.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
