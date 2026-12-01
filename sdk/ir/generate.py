#!/usr/bin/env python3
"""Generate the language-neutral SDK IR from buf's FileDescriptorSet.

This script intentionally does not parse .proto source text. The descriptor set
is the compiler-validated protobuf representation and is the single input.
"""
from __future__ import annotations

import hashlib
import json
import subprocess
import shutil
from pathlib import Path

from google.protobuf import descriptor_pb2

ROOT = Path(__file__).resolve().parents[2]
IR_DIR = ROOT / "sdk" / "ir"
CATALOG_DIR = ROOT / "sdk" / "catalog"
DESCRIPTOR = IR_DIR / "descriptors.bin"
API_JSON = IR_DIR / "api.json"
RPCS_JSON = CATALOG_DIR / "rpcs.json"

FIELD_TYPES = {
    descriptor_pb2.FieldDescriptorProto.TYPE_DOUBLE: "double",
    descriptor_pb2.FieldDescriptorProto.TYPE_FLOAT: "float",
    descriptor_pb2.FieldDescriptorProto.TYPE_INT64: "int64",
    descriptor_pb2.FieldDescriptorProto.TYPE_UINT64: "uint64",
    descriptor_pb2.FieldDescriptorProto.TYPE_INT32: "int32",
    descriptor_pb2.FieldDescriptorProto.TYPE_FIXED64: "fixed64",
    descriptor_pb2.FieldDescriptorProto.TYPE_FIXED32: "fixed32",
    descriptor_pb2.FieldDescriptorProto.TYPE_BOOL: "bool",
    descriptor_pb2.FieldDescriptorProto.TYPE_STRING: "string",
    descriptor_pb2.FieldDescriptorProto.TYPE_GROUP: "group",
    descriptor_pb2.FieldDescriptorProto.TYPE_MESSAGE: "message",
    descriptor_pb2.FieldDescriptorProto.TYPE_BYTES: "bytes",
    descriptor_pb2.FieldDescriptorProto.TYPE_UINT32: "uint32",
    descriptor_pb2.FieldDescriptorProto.TYPE_ENUM: "enum",
    descriptor_pb2.FieldDescriptorProto.TYPE_SFIXED32: "sfixed32",
    descriptor_pb2.FieldDescriptorProto.TYPE_SFIXED64: "sfixed64",
    descriptor_pb2.FieldDescriptorProto.TYPE_SINT32: "sint32",
    descriptor_pb2.FieldDescriptorProto.TYPE_SINT64: "sint64",
}

LABELS = {
    descriptor_pb2.FieldDescriptorProto.LABEL_OPTIONAL: "optional",
    descriptor_pb2.FieldDescriptorProto.LABEL_REQUIRED: "required",
    descriptor_pb2.FieldDescriptorProto.LABEL_REPEATED: "repeated",
}


def lower_camel(name: str) -> str:
    head, *tail = name.split("_")
    return head + "".join(part[:1].upper() + part[1:] for part in tail)


def rebuild_descriptors() -> bytes:
    IR_DIR.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [shutil.which("buf") or "buf", "build", "--as-file-descriptor-set", "-o", str(DESCRIPTOR), "."],
        cwd=ROOT,
        check=True,
    )
    return DESCRIPTOR.read_bytes()


def load_descriptors() -> tuple[descriptor_pb2.FileDescriptorSet, bytes]:
    raw = DESCRIPTOR.read_bytes() if DESCRIPTOR.exists() else rebuild_descriptors()
    document = descriptor_pb2.FileDescriptorSet()
    document.ParseFromString(raw)
    return document, raw


def field_json(field: descriptor_pb2.FieldDescriptorProto, nested_messages: set[str]) -> dict:
    type_name = field.type_name.lstrip(".") if field.type_name else None
    entry = {
        "name": field.name,
        "jsonName": field.json_name or lower_camel(field.name),
        "number": field.number,
        "cardinality": LABELS[field.label],
        "kind": FIELD_TYPES[field.type],
        "proto3Optional": bool(field.proto3_optional),
    }
    if type_name:
        entry["typeName"] = type_name
        entry["mapEntry"] = type_name in nested_messages and type_name.endswith("Entry")
    if field.HasField("oneof_index"):
        entry["oneofIndex"] = field.oneof_index
    if field.default_value:
        entry["defaultValue"] = field.default_value
    return entry


def walk_message(message, prefix: str, file_name: str, messages: dict, nested_messages: set[str]):
    full_name = f"{prefix}.{message.name}" if prefix else message.name
    nested_names = []
    for nested in message.nested_type:
        nested_full = f"{full_name}.{nested.name}"
        nested_messages.add(nested_full)
        nested_names.append(nested_full)
    messages[full_name] = {
        "name": message.name,
        "fullName": full_name,
        "file": file_name,
        "fields": [field_json(field, nested_messages) for field in message.field],
        "oneofs": [oneof.name for oneof in message.oneof_decl],
        "nestedTypes": nested_names,
        "mapEntry": bool(message.options.map_entry),
    }
    for nested in message.nested_type:
        walk_message(nested, full_name, file_name, messages, nested_messages)


def camel_rpc(name: str) -> str:
    return name[:1].lower() + name[1:]


def main() -> None:
    document, raw = load_descriptors()
    files = {}
    messages = {}
    enums = {}
    services = {}
    rpcs = []
    nested_messages: set[str] = set()

    # First pass indexes nested message names so fields can mark map entries.
    for file in document.file:
        if not file.name.startswith("tokuly/"):
            continue
        def mark_nested(message, prefix):
            full = f"{file.package}.{message.name}" if prefix == "" else f"{prefix}.{message.name}"
            for nested in message.nested_type:
                nested_messages.add(f"{full}.{nested.name}")
                mark_nested(nested, full)
        for message in file.message_type:
            mark_nested(message, "")

    for file in document.file:
        if not file.name.startswith("tokuly/"):
            continue
        files[file.name] = {
            "name": file.name,
            "package": file.package,
            "dependencies": list(file.dependency),
            "messageCount": len(file.message_type),
            "serviceCount": len(file.service),
        }
        for enum in file.enum_type:
            full_name = f"{file.package}.{enum.name}"
            enums[full_name] = {
                "name": enum.name,
                "fullName": full_name,
                "file": file.name,
                "values": [
                    {"name": value.name, "number": value.number}
                    for value in enum.value
                ],
            }
        for message in file.message_type:
            walk_message(message, file.package, file.name, messages, nested_messages)
        for service in file.service:
            service_name = f"{file.package}.{service.name}"
            parts = file.package.split(".")
            domain = parts[1] if len(parts) > 1 else ""
            version = parts[2] if len(parts) > 2 else ""
            method_entries = []
            for method in service.method:
                if method.client_streaming and method.server_streaming:
                    kind = "bidi_streaming"
                elif method.client_streaming:
                    kind = "client_streaming"
                elif method.server_streaming:
                    kind = "server_streaming"
                else:
                    kind = "unary"
                entry = {
                    "name": method.name,
                    "camelName": camel_rpc(method.name),
                    "fullName": f"{service_name}/{method.name}",
                    "path": f"/{service_name}/{method.name}",
                    "kind": kind,
                    "clientStreaming": bool(method.client_streaming),
                    "serverStreaming": bool(method.server_streaming),
                    "requestType": method.input_type.lstrip("."),
                    "responseType": method.output_type.lstrip("."),
                    "deprecated": bool(method.options.deprecated),
                }
                method_entries.append(entry)
                rpcs.append({
                    **entry,
                    "service": service_name,
                    "domain": domain,
                    "version": version,
                })
            services[service_name] = {
                "name": service.name,
                "fullName": service_name,
                "file": file.name,
                "package": file.package,
                "domain": domain,
                "version": version,
                "deprecated": bool(service.options.deprecated),
                "methods": method_entries,
            }

    rpcs.sort(key=lambda item: item["fullName"])
    api = {
        "schemaVersion": 1,
        "generator": "sdk/ir/generate.py",
        "descriptorSha256": hashlib.sha256(raw).hexdigest(),
        "summary": {
            "fileCount": len(files),
            "messageCount": len(messages),
            "enumCount": len(enums),
            "serviceCount": len(services),
            "rpcCount": len(rpcs),
            "nonUnaryRpcCount": sum(1 for rpc in rpcs if rpc["kind"] != "unary"),
        },
        "files": files,
        "messages": messages,
        "enums": enums,
        "services": services,
        "rpcs": rpcs,
    }
    catalog = {
        "version": 2,
        "descriptorSha256": api["descriptorSha256"],
        "serviceCount": len(services),
        "methodCount": len(rpcs),
        "services": [
            {
                "name": service["fullName"],
                "domain": service["domain"],
                "version": service["version"],
                "methods": service["methods"],
            }
            for service in sorted(services.values(), key=lambda item: item["fullName"])
        ],
    }
    CATALOG_DIR.mkdir(parents=True, exist_ok=True)
    API_JSON.write_text(json.dumps(api, ensure_ascii=False, indent=2) + "\n")
    RPCS_JSON.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n")
    print(
        f"wrote {API_JSON} and {RPCS_JSON}: "
        f"{len(services)} services, {len(rpcs)} RPCs, {len(messages)} messages"
    )


if __name__ == "__main__":
    main()
