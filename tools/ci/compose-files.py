#!/usr/bin/env python3
"""Keeps the label with the digest of the files a Compose service mounts from the repository.

Compose recreates a container when its image or its definition changed. The content of a mounted file
is part of neither, nor is that of a `configs:` entry (docker/compose#11900, closed as not planned), so
a service whose Caddyfile alone is new would go on with the old one after `docker compose up -d`. With
the digest in a label the definition changes with the files, and the documented `up -d` is enough.

    tools/ci/compose-files.py            check: fails on a digest that is missing or not the files'
    tools/ci/compose-files.py --write    writes the digests; run it after changing a file of infra/

A mount of the repository is one that starts with `./infra/`. What starts with `./` otherwise belongs to
the server's operator, comes with no version and is named in OPERATORS.
"""

import hashlib
import re
import sys
from pathlib import Path

import yaml

OPERATORS = {"./config", "./.env"}


class ComposeLoader(yaml.SafeLoader):
    """YAML with Compose's two merge tags: `!override` puts a value in place of the first file's, and
    `!reset` takes the first file's away, whatever stands behind it."""


def value(loader, node):
    if isinstance(node, yaml.SequenceNode):
        return loader.construct_sequence(node, deep=True)
    if isinstance(node, yaml.MappingNode):
        return loader.construct_mapping(node, deep=True)
    return loader.construct_scalar(node)


ComposeLoader.add_constructor("!override", value)
ComposeLoader.add_constructor("!reset", lambda loader, node: None)


def digest(root, mounts):
    """Of the paths and bytes of the files under the mounts, whatever order they are written in."""
    total = hashlib.sha256()
    for mount in sorted(mounts):
        path = root / mount
        files = sorted(p for p in path.rglob("[!.]*") if p.is_file()) if path.is_dir() else [path]
        for file in files:
            content = hashlib.sha256(file.read_bytes()).hexdigest()
            total.update(f"{content}  {file.relative_to(root).as_posix()}\n".encode())
    return total.hexdigest()[:16]


def source(volume):
    return volume.get("source", "") if isinstance(volume, dict) else volume.split(":")[0]


def label_of(compose):
    """Each file has a label of its own: a service gets the labels of every file of COMPOSE_FILE."""
    return ".".join(["tokuly.files", *compose.name.removesuffix(".yaml").split(".")[1:]])


def check(compose, write):
    """The problems of one Compose file, and how many services mount files of the repository."""
    root, text, label = compose.parent, compose.read_text(), label_of(compose)
    problems, services = [], 0
    for name, service in yaml.load(text, ComposeLoader)["services"].items():
        where = f"{compose.name}: {name}"
        mounts = [source(volume) for volume in service.get("volumes") or []]
        ours = [mount for mount in mounts if mount.startswith("./infra/")]
        problems += [
            f"{where} mounts {mount}: neither a file of infra/ nor one of the operator's (OPERATORS)"
            for mount in mounts
            if mount.startswith("./") and mount not in ours and mount not in OPERATORS
        ]
        if service.get("configs"):
            problems.append(f"{where} has `configs:`, whose changes Compose does not see: mount the file")
        missing = [mount for mount in ours if not (root / mount).exists()]
        problems += [f"{where} mounts {mount}, which does not exist" for mount in missing]
        if not ours or missing:
            continue
        services += 1
        wanted = digest(root, ours)
        found = (service.get("labels") or {}).get(label)
        if found == wanted:
            continue
        line = re.compile(rf'(^  {re.escape(name)}:\n(?:(?!  \S).*\n)*?      {re.escape(label)}: )"\w*"', re.M)
        if write and line.search(text):
            text = line.sub(rf'\g<1>"{wanted}"', text, count=1)
        else:
            problems.append(f'{where} needs the label `{label}: "{wanted}"`, not {found!r}')
    if write:
        compose.write_text(text)
    return problems, services


def main(arguments):
    write = "--write" in arguments
    given = [Path(argument).resolve() for argument in arguments if argument != "--write"]
    root = given[0] if given else Path(__file__).resolve().parents[2]
    problems, services = [], 0
    for compose in sorted(root.glob("compose*.yaml")):
        found, count = check(compose, write)
        problems += found
        services += count
    if problems:
        sys.exit("\n".join([*problems, "After a change in infra/: tools/ci/compose-files.py --write"]))
    if not services:
        sys.exit("no service mounts a file of infra/: this script no longer reads the Compose files right")
    print(f"compose-files: {services} services carry the digest of what they mount from infra/")


main(sys.argv[1:])
