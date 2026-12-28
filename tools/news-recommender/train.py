#!/usr/bin/env python3
"""Fine-tune a text Transformer to rank candidates from an IDEA-shaped export."""

from __future__ import annotations

import argparse
import json
import math
import random
from bisect import bisect_left, bisect_right
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime, timezone
from itertools import groupby
from pathlib import Path
from typing import Iterator

import torch
from torch.utils.data import Dataset
from torchmetrics.retrieval import RetrievalMRR, RetrievalNormalizedDCG, RetrievalRecall
from transformers import AutoModelForSequenceClassification, AutoTokenizer, Trainer, TrainingArguments

DEFAULT_MODEL = "google-bert/bert-base-multilingual-cased"
DEFAULT_MODEL_REVISION = "3f076fdb1ab68d5b2880cb87a0886f315b8146f8"
DEFAULT_AFFINITY_HALF_LIFE_DAYS = 30
SERVING_POOL_SIZE = 500
# Not categories: IDEA writes `None` where there is none, and `test` on the articles its experiment put into the readers' lists by hand,
# which says that somebody was shown the article.
NO_CATEGORY = {"none", "test"}


@dataclass(frozen=True)
class Article:
    outlet: str
    categories: tuple[str, ...]
    published_at: float

    def features_at(self, available_at: float) -> str:
        age_hours = max(available_at - self.published_at, 0.0) / 3600.0
        if age_hours < 6:
            age = "under 6 hours"
        elif age_hours < 24:
            age = "6 to 24 hours"
        elif age_hours < 72:
            age = "1 to 3 days"
        elif age_hours < 168:
            age = "3 to 7 days"
        else:
            age = "7 or more days"
        return " [SEP] ".join(part for part in (self.outlet, *self.categories, f"Age: {age}") if part)


@dataclass(frozen=True)
class Interaction:
    occurred_at: float
    article_id: str


@dataclass(frozen=True)
class Example:
    history: str
    article_id: str
    article_features: str
    published_at: float
    label: int
    group: int
    fallback_score: float = 0.0
    clicks_so_far: int = 0


@dataclass(frozen=True)
class Query:
    """A reader who opens articles they have not read, and what was known of them just before."""

    user_id: str
    available_at: float
    history: tuple[str, ...]
    events: tuple[Interaction, ...]
    targets: tuple[str, ...]
    consumed: frozenset[str]


@dataclass(frozen=True)
class Split:
    """The queries before one global moment, and the first of each reader after it."""

    cutoff: float
    training: list[Query]
    validation: list[Query]
    # Readers of each article before the cutoff.
    popularity: Counter[str]


def read_json(path: Path):
    raw = path.read_bytes()
    errors: list[Exception] = []
    for encoding in ("utf-8-sig", "cp1252"):
        try:
            return json.loads(raw.decode(encoding))
        except (UnicodeDecodeError, json.JSONDecodeError) as error:
            errors.append(error)
    raise ValueError(f"{path} is not valid UTF-8 or Windows-1252 JSON") from errors[-1]


def read_articles(path: Path) -> dict[str, Article]:
    rows = read_json(path)
    if not isinstance(rows, list):
        raise ValueError(f"{path} must contain a JSON array")
    articles: dict[str, Article] = {}
    for row in rows:
        if not isinstance(row, dict):
            continue
        article_id = str(row.get("articleId") or "").strip()
        outlet = str(row.get("outlet") or "").strip()
        categories: list[str] = []
        for field in ("primaryCategory", "subCategories"):
            value = row.get(field)
            if isinstance(value, str) and value.strip():
                categories.append(value.strip())
            elif isinstance(value, list):
                categories.extend(item.strip() for item in value if isinstance(item, str) and item.strip())
        categories = [name for name in dict.fromkeys(categories) if name.casefold() not in NO_CATEGORY]
        if article_id and (outlet or categories):
            try:
                published_at = timestamp(row.get("datePublished"))
            except (ValueError, OverflowError):
                continue
            articles[article_id] = Article(outlet, tuple(categories), published_at)
    return articles


def timestamp(value: object) -> float:
    if isinstance(value, (int, float)):
        return float(value)
    text = str(value or "").strip()
    try:
        return float(text)
    except ValueError:
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed.timestamp()


def read_sequences(path: Path, articles: dict[str, Article]) -> dict[str, list[Interaction]]:
    rows = read_json(path)
    if not isinstance(rows, list):
        raise ValueError(f"{path} must contain a JSON array")
    events: dict[str, list[Interaction]] = defaultdict(list)
    for row in rows:
        if not isinstance(row, dict):
            continue
        user_id = str(row.get("informfully_id") or "").strip()
        article_id = str(row.get("articleId") or "").strip()
        if not user_id or article_id not in articles:
            continue
        occurred_at = timestamp(row.get("createdAt") or row.get("date"))
        if articles[article_id].published_at > occurred_at:
            continue
        events[user_id].append(Interaction(occurred_at, article_id))
    return {
        user_id: sorted(user_events, key=lambda event: (event.occurred_at, event.article_id))
        for user_id, user_events in events.items()
    }


def article_history(article_ids: list[str], articles: dict[str, Article], max_history: int, available_at: float) -> str:
    return " [SEP] ".join(articles[article_id].features_at(available_at) for article_id in article_ids[-max_history:])


def latest_click_history(events: list[Interaction]) -> list[str]:
    """Match the serving history: one row per article, ordered by last click."""
    last_clicked_at = {event.article_id: event.occurred_at for event in events}
    return sorted(last_clicked_at, key=lambda article_id: (last_clicked_at[article_id], article_id))


def sample_negatives(catalog: Catalog, query: Query, count: int, rng: random.Random) -> list[str]:
    eligible = [article_id for article_id in catalog.pool_at(query.available_at) if article_id not in query.consumed]
    rng.shuffle(eligible)
    return eligible[:count]


def affinity_at(
    history: list[Interaction], articles: dict[str, Article], available_at: float, half_life_days: int
) -> dict[str, float]:
    """Mirror the feed's click-only tag affinity at a validation timestamp."""
    half_life_seconds = float(half_life_days * 24 * 60 * 60)
    states: dict[str, tuple[float, float]] = {}
    seen_articles: set[str] = set()
    for event in history:
        if event.article_id in seen_articles:
            continue
        seen_articles.add(event.article_id)
        for tag in set(articles[event.article_id].categories):
            score, updated_at = states.get(tag, (0.0, event.occurred_at))
            decayed = score * 0.5 ** (max(event.occurred_at - updated_at, 0.0) / half_life_seconds)
            states[tag] = (min(20.0, max(-20.0, decayed + 1.0)), event.occurred_at)
    return {
        tag: score * 0.5 ** (max(available_at - updated_at, 0.0) / half_life_seconds)
        for tag, (score, updated_at) in states.items()
    }


def feed_score(article: Article, affinity: dict[str, float], available_at: float) -> float:
    age_hours = max(available_at - article.published_at, 0.0) / 3600.0
    freshness = 0.5 ** (age_hours / 36.0)
    interest = sum(affinity.get(tag, 0.0) for tag in sorted(set(article.categories)))
    return freshness * math.exp(min(6.0, max(-6.0, interest)) * 0.35)


class Catalog:
    """The articles in the order they came out."""

    def __init__(self, articles: dict[str, Article]):
        published = sorted((article.published_at, article_id) for article_id, article in articles.items())
        self.times = [published_at for published_at, _ in published]
        self.ids = [article_id for _, article_id in published]

    def pool_at(self, available_at: float) -> list[str]:
        """What the feed ranks at that moment: the newest articles."""
        end = bisect_right(self.times, available_at)
        return self.ids[max(end - SERVING_POOL_SIZE, 0) : end]


def split_queries(
    sequences: dict[str, list[Interaction]], catalog: Catalog, validation_fraction: float, *, first_only: bool = True
) -> Split:
    """`first_only`: one validation query per reader, so that whoever reads much does not count for more."""
    all_events = sorted(event.occurred_at for user_events in sequences.values() for event in user_events)
    if len(all_events) < 2:
        raise ValueError("the dataset needs at least two dated interactions")
    cutoff = all_events[min(max(int(len(all_events) * (1 - validation_fraction)), 1), len(all_events) - 1)]
    split = Split(cutoff, [], [], Counter())
    for user_id, events in sorted(sequences.items()):
        before = [event for event in events if event.occurred_at < cutoff]
        if not before:
            continue
        split.popularity.update({event.article_id for event in before})
        history: list[str] = []
        past: list[Interaction] = []
        # Repeated reads update the history, but a target is an article the reader had not opened.
        for occurred_at, together in groupby(events, key=lambda event: event.occurred_at):
            together = list(together)
            opened = list(dict.fromkeys(event.article_id for event in together))
            reachable = set(catalog.pool_at(occurred_at))
            targets = tuple(article_id for article_id in opened if article_id not in history and article_id in reachable)
            if history and targets:
                query = Query(
                    user_id, occurred_at, tuple(history), tuple(past), targets, frozenset(history) | frozenset(opened)
                )
                (split.validation if occurred_at >= cutoff else split.training).append(query)
                if first_only and occurred_at >= cutoff:
                    break
            for article_id in opened:
                if article_id in history:
                    history.remove(article_id)
                history.append(article_id)
            past.extend(together)
    return split


def first_reads(sequences: dict[str, list[Interaction]]) -> dict[str, list[float]]:
    """When each article was opened, once per reader."""
    reads: dict[str, list[float]] = defaultdict(list)
    for events in sequences.values():
        for article_id, occurred_at in {event.article_id: event.occurred_at for event in reversed(events)}.items():
            reads[article_id].append(occurred_at)
    return {article_id: sorted(times) for article_id, times in reads.items()}


def pairs(
    query: Query,
    slate: list[tuple[str, int]],
    group: int,
    articles: dict[str, Article],
    reads: dict[str, list[float]],
    max_history: int,
    affinity_half_life_days: int | None = None,
) -> Iterator[Example]:
    """The reader with each article of the slate, and what the baselines say of it (the feed's score with a half-life)."""
    at = query.available_at
    history = article_history(list(query.history), articles, max_history, at)
    affinity = affinity_half_life_days and affinity_at(list(query.events), articles, at, affinity_half_life_days)
    for article_id, label in slate:
        article = articles[article_id]
        yield Example(
            history,
            article_id,
            article.features_at(at),
            article.published_at,
            label,
            group,
            0.0 if affinity is None else feed_score(article, affinity, at),
            bisect_left(reads.get(article_id, []), at),
        )


def build_examples(
    sequences: dict[str, list[Interaction]],
    articles: dict[str, Article],
    *,
    max_history: int,
    max_train_positives: int,
    max_valid_users: int,
    negatives_per_positive: int,
    validation_negatives: int,
    validation_fraction: float,
    seed: int,
    affinity_half_life_days: int = DEFAULT_AFFINITY_HALF_LIFE_DAYS,
) -> tuple[list[Example], list[Example], Split]:
    """The pairs to train on, the validation slates, and the queries: `group` of a slate is its place in `validation`."""
    rng = random.Random(seed)
    catalog = Catalog(articles)
    split = split_queries(sequences, catalog, validation_fraction)
    reads = first_reads(sequences)
    positives = [(query, article_id) for query in split.training for article_id in query.targets]
    if max_train_positives:
        rng.shuffle(positives)
        positives = positives[:max_train_positives]
    rng.shuffle(split.validation)
    if max_valid_users:
        del split.validation[max_valid_users:]

    training: list[Example] = []
    for query, positive_id in positives:
        slate = [(positive_id, 1), *((one, 0) for one in sample_negatives(catalog, query, negatives_per_positive, rng))]
        training.extend(pairs(query, slate, -1, articles, reads, max_history))
    validation: list[Example] = []
    for group, query in enumerate(split.validation):
        negatives = sample_negatives(catalog, query, validation_negatives, rng)
        slate = [*((one, 1) for one in query.targets), *((one, 0) for one in negatives)]
        validation.extend(pairs(query, slate, group, articles, reads, max_history, affinity_half_life_days))
    return training, validation, split


def baselines(validation: list[Example], popularity: Counter[str]) -> dict[str, dict[str, float]]:
    """What a ranking has to beat, on the same slates."""
    return {
        # Every read until the moment of the query: what a server can count. The bar.
        "popularity_so_far": ranking_metrics(validation, [float(example.clicks_so_far) for example in validation]),
        # Reads before the cutoff alone. It knows nothing of an article that came out later, so it says little.
        "popularity_at_cutoff": ranking_metrics(
            validation, [float(popularity[example.article_id]) for example in validation]
        ),
        "feed_score_category_proxy": ranking_metrics(validation, [example.fallback_score for example in validation]),
    }


class RankingDataset(Dataset):
    def __init__(self, examples: list[Example]):
        self.examples = examples

    def __len__(self) -> int:
        return len(self.examples)

    def __getitem__(self, index: int) -> dict[str, str | int]:
        example = self.examples[index]
        return {"history": example.history, "candidate": example.article_features, "labels": example.label}


class PairCollator:
    def __init__(self, tokenizer, max_length: int):
        self.tokenizer = tokenizer
        self.max_length = max_length

    def __call__(self, rows: list[dict[str, str | int]]) -> dict[str, torch.Tensor]:
        batch = self.tokenizer(
            [str(row["history"]) for row in rows],
            [str(row["candidate"]) for row in rows],
            max_length=self.max_length,
            truncation="longest_first",
            padding=True,
            return_tensors="pt",
        )
        batch["labels"] = torch.tensor([int(row["labels"]) for row in rows], dtype=torch.long)
        return batch


def ranking_metrics(examples: list[Example], scores: list[float]) -> dict[str, float]:
    return {name: float(values.mean()) for name, values in metrics_per_query(examples, scores).items()}


def metrics_per_query(examples: list[Example], scores: list[float]) -> dict[str, torch.Tensor]:
    """In the order of the groups."""
    ordered_scores = [0.0] * len(examples)
    groups: dict[int, list[int]] = defaultdict(list)
    for index, example in enumerate(examples):
        groups[example.group].append(index)
    for indexes in groups.values():
        # Use freshness, then article ID, for tied scores so retrieval metrics
        # do not depend on the input row order.
        ranked = sorted(
            indexes,
            key=lambda index: (-scores[index], -examples[index].published_at, examples[index].article_id),
        )
        for rank, index in enumerate(ranked):
            ordered_scores[index] = float(len(ranked) - rank)

    predictions = torch.tensor(ordered_scores, dtype=torch.float32)
    targets = torch.tensor([example.label for example in examples], dtype=torch.long)
    indexes = torch.tensor([example.group for example in examples], dtype=torch.long)
    options = {"empty_target_action": "error", "aggregation": lambda values, dim: values}
    return {
        "mrr": RetrievalMRR(**options)(predictions, targets, indexes=indexes),
        "recall@10": RetrievalRecall(top_k=10, **options)(predictions, targets, indexes=indexes),
        "ndcg@10": RetrievalNormalizedDCG(top_k=10, **options)(predictions, targets, indexes=indexes),
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "dataset_dir", type=Path, help="directory with articles.json and interactions.json from an IDEA-shaped export"
    )
    parser.add_argument(
        "--dataset-source",
        choices=("tokuly-opt-in-export", "informfully-idea"),
        required=True,
        help="operator-supplied source label for metrics.json; the input directory is not verified",
    )
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument(
        "--model-revision",
        help="Hugging Face revision to train from; use a commit SHA for reproducible custom-model runs",
    )
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parent / "artifacts")
    parser.add_argument("--max-history", type=int, default=20)
    parser.add_argument("--max-length", type=int, default=256)
    parser.add_argument("--max-train-positives", type=int, default=3000)
    parser.add_argument("--max-valid-users", type=int, default=200)
    parser.add_argument("--negatives-per-positive", type=int, default=4)
    parser.add_argument("--validation-negatives", type=int, default=49)
    parser.add_argument("--validation-fraction", type=float, default=0.2)
    parser.add_argument(
        "--affinity-half-life-days",
        type=int,
        default=DEFAULT_AFFINITY_HALF_LIFE_DAYS,
        help="match TOKULY_NEWS_AFFINITY_HALF_LIFE_DAYS when comparing the feed baseline",
    )
    parser.add_argument("--batch-size", type=int, default=8)
    parser.add_argument("--epochs", type=int, default=1)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--cpu", action="store_true", help="Force CPU instead of using MPS or CUDA when available")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if min(
        args.max_history,
        args.max_length,
        args.batch_size,
        args.epochs,
        args.negatives_per_positive,
        args.validation_negatives,
    ) < 1:
        raise ValueError("history, max-length, batch-size, epochs, and negative counts must be positive")
    if args.max_train_positives < 0 or args.max_valid_users < 0:
        raise ValueError("max-train-positives and max-valid-users cannot be negative")
    if not 0 < args.validation_fraction < 1:
        raise ValueError("validation-fraction must be between 0 and 1")
    if args.affinity_half_life_days < 1:
        raise ValueError("affinity-half-life-days must be positive")

    articles = read_articles(args.dataset_dir / "articles.json")
    sequences = read_sequences(args.dataset_dir / "interactions.json", articles)
    training, validation, split = build_examples(
        sequences,
        articles,
        max_history=args.max_history,
        max_train_positives=args.max_train_positives,
        max_valid_users=args.max_valid_users,
        negatives_per_positive=args.negatives_per_positive,
        validation_negatives=args.validation_negatives,
        validation_fraction=args.validation_fraction,
        affinity_half_life_days=args.affinity_half_life_days,
        seed=args.seed,
    )
    if not training or not validation:
        raise ValueError("the dataset needs metadata, pre-cutoff history, and unseen post-cutoff interactions")

    args.output.mkdir(parents=True, exist_ok=True)
    model_revision = args.model_revision
    if model_revision is None and args.model == DEFAULT_MODEL:
        model_revision = DEFAULT_MODEL_REVISION
    model_load_kwargs = {"revision": model_revision} if model_revision is not None else {}
    tokenizer = AutoTokenizer.from_pretrained(args.model, **model_load_kwargs)
    model = AutoModelForSequenceClassification.from_pretrained(
        args.model, num_labels=2, **model_load_kwargs
    )
    training_args = TrainingArguments(
        output_dir=str(args.output / "trainer-state"),
        num_train_epochs=args.epochs,
        per_device_train_batch_size=args.batch_size,
        learning_rate=2e-5,
        weight_decay=0.01,
        save_strategy="no",
        report_to="none",
        logging_strategy="epoch",
        dataloader_pin_memory=False,
        dataloader_num_workers=0,
        remove_unused_columns=False,
        per_device_eval_batch_size=args.batch_size * 8,
        bf16=torch.cuda.is_available() and not args.cpu,
        use_cpu=args.cpu,
        seed=args.seed,
        data_seed=args.seed,
    )
    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=RankingDataset(training),
        data_collator=PairCollator(tokenizer, args.max_length),
        processing_class=tokenizer,
    )
    trainer.train()
    prediction = trainer.predict(RankingDataset(validation))
    probabilities = torch.softmax(torch.as_tensor(prediction.predictions), dim=-1)[:, 1].tolist()
    metrics = {
        "fine_tuned_transformer": ranking_metrics(validation, probabilities),
        **baselines(validation, split.popularity),
    }

    trainer.save_model(str(args.output))
    tokenizer.save_pretrained(args.output)
    report = {
        "dataset": args.dataset_source,
        "base_model": args.model,
        "base_model_revision": model_revision,
        "device": str(training_args.device),
        "interaction_timestamp_precision": (
            "UTC day" if args.dataset_source == "tokuly-opt-in-export" else "as published by source"
        ),
        "candidate_catalog_scope": (
            "articles clicked by the opted-in cohort; not the full Tokuly feed"
            if args.dataset_source == "tokuly-opt-in-export"
            else "articles present in the public IDEA dataset"
        ),
        "max_history": args.max_history,
        "max_length": args.max_length,
        "validation_fraction": args.validation_fraction,
        "affinity_half_life_days": args.affinity_half_life_days,
        "serving_pool_size": SERVING_POOL_SIZE,
        "validation_cutoff_utc": datetime.fromtimestamp(split.cutoff, timezone.utc).isoformat(),
        "train_pairs": len(training),
        "validation_users": len({example.group for example in validation}),
        "metrics": metrics,
        "evaluation": "first unseen post-cutoff event group with targets in the simulated latest-500 published-article pool, ranked against time-available sampled articles; ties use publication time then article ID",
    }
    (args.output / "metrics.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
