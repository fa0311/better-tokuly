//! A request refused by a `buf.validate` rule tells the client why with a
//! reason (`docs/validation.md`): every field with rules names one in
//! `(tokuly.common.v1.reason)`. Without it the server could only answer
//! `INVALID_ARGUMENT`, which no screen can explain.
use std::{path::Path, process::Command, sync::OnceLock};

use buffa::{Extension, ExtensionSet as _, Message as _, extension::codecs::StringCodec};
use buffa_descriptor::generated::descriptor::{DescriptorProto, FileDescriptorSet};
use protovalidate_buffa::proto::__buffa::ext::{FIELD, MESSAGE};

/// `(tokuly.common.v1.reason)`, declared here so the check needs no
/// compiled package.
const REASON: Extension<StringCodec> = Extension::new(50000, "google.protobuf.FieldOptions");

/// The whole API, built once for the tests of this file.
fn descriptors() -> &'static FileDescriptorSet {
    static SET: OnceLock<FileDescriptorSet> = OnceLock::new();
    SET.get_or_init(build_descriptors)
}

fn build_descriptors() -> FileDescriptorSet {
    let repo = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../..");
    let out = std::env::temp_dir().join(format!("tokuly-reasons-{}.binpb", std::process::id()));
    let buf = std::env::var("BUF").unwrap_or_else(|_| "buf".into());
    let status = Command::new(buf)
        .current_dir(&repo)
        .args(["build", "--as-file-descriptor-set", "-o"])
        .arg(&out)
        .status()
        .expect("buf is on PATH");
    assert!(status.success(), "`buf build` failed");
    let bytes = std::fs::read(&out).unwrap();
    std::fs::remove_file(&out).ok();
    FileDescriptorSet::decode_from_slice(&bytes).unwrap()
}

fn fields_without_reason(scope: &str, message: &DescriptorProto, missing: &mut Vec<String>) {
    let name = format!("{scope}.{}", message.name.as_deref().unwrap_or_default());
    for nested in &message.nested_type {
        fields_without_reason(&name, nested, missing);
    }
    for field in &message.field {
        let Some(options) = field.options.as_option() else { continue };
        let Some(rules) = options.extension(&FIELD) else { continue };
        let only_ignore = rules.r#type.is_none() && rules.cel.is_empty() && rules.required.is_none();
        if !only_ignore && options.extension(&REASON).is_none_or(|reason| reason.is_empty()) {
            missing.push(format!("{name}.{}", field.name.as_deref().unwrap_or_default()));
        }
    }
}

#[test]
fn every_field_with_rules_names_its_reason() {
    let mut missing = Vec::new();
    for file in descriptors().file.iter().filter(|f| f.name.as_deref().is_some_and(|n| n.starts_with("tokuly/"))) {
        for message in &file.message_type {
            fields_without_reason(file.package.as_deref().unwrap_or_default(), message, &mut missing);
        }
    }
    assert!(missing.is_empty(), "fields with buf.validate rules but no (tokuly.common.v1.reason): {missing:?}");
}

/// A rule of a whole message has no field to take a reason from: its `id` is
/// the reason, and `cel_expression` (which has no `id`) is not used there.
fn message_rules_without_reason(scope: &str, message: &DescriptorProto, missing: &mut Vec<String>) {
    let name = format!("{scope}.{}", message.name.as_deref().unwrap_or_default());
    for nested in &message.nested_type {
        message_rules_without_reason(&name, nested, missing);
    }
    let Some(rules) = message.options.as_option().and_then(|options| options.extension(&MESSAGE)) else { return };
    let is_reason = |id: &str| {
        id.starts_with(|c: char| c.is_ascii_uppercase())
            && id.bytes().all(|b| b.is_ascii_uppercase() || b.is_ascii_digit() || b == b'_')
    };
    if !rules.cel_expression.is_empty() || rules.cel.iter().any(|rule| !rule.id.as_deref().is_some_and(is_reason)) {
        missing.push(name);
    }
}

#[test]
fn every_message_rule_is_named_by_its_reason() {
    let mut missing = Vec::new();
    for file in descriptors().file.iter().filter(|f| f.name.as_deref().is_some_and(|n| n.starts_with("tokuly/"))) {
        for message in &file.message_type {
            message_rules_without_reason(file.package.as_deref().unwrap_or_default(), message, &mut missing);
        }
    }
    assert!(missing.is_empty(), "message rules whose id is not a SCREAMING_SNAKE reason: {missing:?}");
}

/// The services of the packages that have rules. Only a service impl with
/// `#[protovalidate_buffa::connect_impl]` checks them, so every impl of one
/// of these services must carry it.
#[test]
fn services_with_rules_check_them() {
    let repo = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../..");
    // (domain, service): two packages may name a service alike (`ClipService`
    // in notes and in live), and a domain's services live in its own crate.
    let mut services = Vec::new();
    for file in descriptors().file.iter().filter(|f| f.dependency.iter().any(|d| d == "buf/validate/validate.proto")) {
        let domain = file.package.as_deref().unwrap_or_default().split('.').nth(1).unwrap_or_default().to_owned();
        services.extend(file.service.iter().filter_map(|s| s.name.clone()).map(|name| (domain.clone(), name)));
    }
    let mut unchecked = Vec::new();
    for crate_dir in std::fs::read_dir(repo.join("backend/crates")).unwrap().flatten() {
        let crate_name = crate_dir.file_name().to_string_lossy().into_owned();
        let mut pending = vec![crate_dir.path().join("src")];
        while let Some(dir) = pending.pop() {
            let Ok(entries) = std::fs::read_dir(&dir) else { continue };
            for path in entries.flatten().map(|e| e.path()) {
                if path.is_dir() {
                    pending.push(path);
                    continue;
                }
                let Ok(source) = std::fs::read_to_string(&path) else { continue };
                let lines: Vec<&str> = source.lines().collect();
                for (i, line) in lines.iter().enumerate() {
                    let Some(service) = line.strip_prefix("impl ").and_then(|rest| rest.split_whitespace().next())
                    else {
                        continue;
                    };
                    let checked = i > 0 && lines[i - 1].trim() == "#[protovalidate_buffa::connect_impl]";
                    let ours = services.iter().any(|(domain, name)| *domain == crate_name && name == service);
                    if ours && line.contains(" for ") && !checked {
                        unchecked.push(format!("{}:{}", path.display(), i + 1));
                    }
                }
            }
        }
    }
    assert!(unchecked.is_empty(), "service impls without #[protovalidate_buffa::connect_impl]: {unchecked:?}");
}

/// Every CEL expression of a field's rules, its list items' and its map
/// entries' too.
fn field_expressions(rules: &protovalidate_buffa::proto::FieldRules, out: &mut Vec<String>) {
    use protovalidate_buffa::proto::__buffa::oneof::field_rules::Type;
    out.extend(rules.cel.iter().filter_map(|rule| rule.expression.clone()));
    out.extend(rules.cel_expression.iter().cloned());
    match &rules.r#type {
        Some(Type::Repeated(repeated)) => {
            if let Some(items) = repeated.items.as_option() {
                field_expressions(items, out);
            }
        }
        Some(Type::Map(map)) => {
            for entry in [map.keys.as_option(), map.values.as_option()].into_iter().flatten() {
                field_expressions(entry, out);
            }
        }
        _ => {}
    }
}

fn expressions(scope: &str, message: &DescriptorProto, out: &mut Vec<(String, String)>) {
    let name = format!("{scope}.{}", message.name.as_deref().unwrap_or_default());
    for nested in &message.nested_type {
        expressions(&name, nested, out);
    }
    if let Some(rules) = message.options.as_option().and_then(|options| options.extension(&MESSAGE)) {
        let cel =
            rules.cel.iter().filter_map(|rule| rule.expression.clone()).chain(rules.cel_expression.iter().cloned());
        out.extend(cel.map(|expression| (name.clone(), expression)));
    }
    for field in &message.field {
        let Some(rules) = field.options.as_option().and_then(|options| options.extension(&FIELD)) else { continue };
        let mut found = Vec::new();
        field_expressions(&rules, &mut found);
        let path = format!("{name}.{}", field.name.as_deref().unwrap_or_default());
        out.extend(found.into_iter().map(|expression| (path.clone(), expression)));
    }
}

/// protovalidate checks every rule of a request, not only until the first
/// one fails: a `max_items` does not stop a CEL rule from walking all of a
/// list that is far too long. One walk is as cheap as reading the request;
/// a walk inside a walk (`all` over a `filter`) is quadratic, and one
/// request of a few MiB is then 10¹² steps. Such a rule starts by refusing
/// a list that is too long, `this.items.size() > 12 || …`, which CEL
/// stops at; uniqueness is `repeated.unique` (linear) where it fits.
#[test]
fn cel_rules_that_walk_a_list_inside_a_list_bound_it_first() {
    let mut all = Vec::new();
    for file in descriptors().file.iter().filter(|f| f.name.as_deref().is_some_and(|n| n.starts_with("tokuly/"))) {
        for message in &file.message_type {
            expressions(file.package.as_deref().unwrap_or_default(), message, &mut all);
        }
    }
    let walks = |expression: &str| {
        [".all(", ".exists(", ".exists_one(", ".filter(", ".map("]
            .iter()
            .map(|m| expression.matches(m).count())
            .sum::<usize>()
    };
    let guarded = |expression: &str| {
        let (head, _) = expression.split_once("||").unwrap_or_default();
        let head = head.trim();
        head.ends_with(|c: char| c.is_ascii_digit()) && head.contains(".size() >") && walks(head) == 0
    };
    let unbounded: Vec<_> =
        all.iter().filter(|(_, expression)| walks(expression) > 1 && !guarded(expression)).collect();
    assert!(unbounded.is_empty(), "CEL rules that walk a list inside a list without a size guard first: {unbounded:?}");
    assert!(guarded(
        "this.columns.size() > 12 || this.columns.all(c, this.columns.filter(d, d.id == c.id).size() == 1)"
    ));
    assert!(!guarded("this.columns.all(c, this.columns.filter(d, d.id == c.id).size() == 1)"));
}
