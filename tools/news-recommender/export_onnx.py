#!/usr/bin/env python3
"""Export a locally trained news ranker to the Rust serving artifact format."""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
from pathlib import Path

import numpy
import onnxruntime
import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer

# What the Rust runtime feeds the model and reads from it (backend/crates/feed/src/news/model.rs).
INPUTS = ("input_ids", "attention_mask", "token_type_ids")
OUTPUT = "logits"


def export(model_dir: Path, output: Path) -> None:
    """Writes `output` from the model in `model_dir`, with any batch size and sequence length, and
    checks that ONNX Runtime gives the scores PyTorch gives."""
    tokenizer = AutoTokenizer.from_pretrained(str(model_dir))
    model = AutoModelForSequenceClassification.from_pretrained(str(model_dir)).eval()
    # The exporter traces the model's return value: a tuple, not the dictionary-like output.
    model.config.return_dict = False

    def encode(pairs: list[tuple[str, str]]) -> dict[str, torch.Tensor]:
        encoded = tokenizer([a for a, _ in pairs], [b for _, b in pairs], padding=True, return_tensors="pt")
        return {name: encoded[name] for name in INPUTS}

    sample = encode([("a reader's history", "a candidate article"), ("another, longer history of clicks", "news")])
    batch, sequence = torch.export.Dim("batch_size"), torch.export.Dim("sequence_length")
    torch.onnx.export(
        model,
        kwargs=sample,
        f=str(output),
        input_names=list(INPUTS),
        output_names=[OUTPUT],
        dynamic_shapes={name: {0: batch, 1: sequence} for name in INPUTS},
        opset_version=18,
        dynamo=True,
        external_data=False,
    )

    session = onnxruntime.InferenceSession(str(output), providers=["CPUExecutionProvider"])
    if [value.name for value in session.get_inputs()] != list(INPUTS) or session.get_outputs()[0].name != OUTPUT:
        raise RuntimeError("the exported model does not have the inputs and the output the runtime uses")
    # Other shapes than the traced one: one row, and three rows of another length.
    for pairs in ([("x", "y")], [("one two three four five six seven", "eight nine")] * 3):
        inputs = encode(pairs)
        with torch.no_grad():
            expected = model(**inputs)[0].numpy()
        (got,) = session.run([OUTPUT], {name: tensor.numpy() for name, tensor in inputs.items()})
        if got.shape != expected.shape or not numpy.allclose(got, expected, atol=1e-4):
            raise RuntimeError("ONNX Runtime and PyTorch disagree on the exported model's scores")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def parse_args() -> argparse.Namespace:
    artifacts = Path(__file__).resolve().parent / "artifacts"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model-dir", type=Path, default=artifacts, help="Directory produced by train.py")
    parser.add_argument("--output", type=Path, default=artifacts / "runtime", help="Runtime artifact directory")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    metrics_path = args.model_dir / "metrics.json"
    tokenizer_path = args.model_dir / "tokenizer.json"
    if not metrics_path.is_file() or not tokenizer_path.is_file():
        raise ValueError("model-dir must contain metrics.json and tokenizer.json from train.py")

    report = json.loads(metrics_path.read_text(encoding="utf-8"))
    max_history = int(report["max_history"])
    max_length = int(report["max_length"])
    if not 1 <= max_history <= 50 or not 3 <= max_length <= 512:
        raise ValueError("the trained history and sequence lengths are outside the Rust runtime limits")

    args.output.mkdir(parents=True, exist_ok=True)
    exported_model = args.output / "model.onnx"
    export(args.model_dir, exported_model)
    shutil.copyfile(tokenizer_path, args.output / "tokenizer.json")

    manifest = {
        "format": "tokuly-news-ranker",
        "format_version": 1,
        "feature_schema": "outlet-categories-and-age-v1",
        "max_history": max_history,
        "max_length": max_length,
        "model_sha256": sha256(exported_model),
        "tokenizer_sha256": sha256(args.output / "tokenizer.json"),
    }
    (args.output / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
