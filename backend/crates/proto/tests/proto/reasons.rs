//! A `buf.validate` rule holds only where the service checks it
//! (`docs/develop/validation.md`). That every rule names its reason is
//! `tools/ci/proto-reasons.py`, which needs no build.
use std::{path::Path, process::Command};

use buffa::Message as _;
use buffa_descriptor::generated::descriptor::FileDescriptorSet;

/// The whole API.
fn descriptors() -> FileDescriptorSet {
    let repo = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../..");
    let out = std::env::temp_dir().join(format!("tokuly-services-{}.binpb", std::process::id()));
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
