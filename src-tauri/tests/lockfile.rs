//! Regressionstest für Dependabot-Alert #4: `zip` < 9 darf nicht in Cargo.lock stehen.

const CARGO_LOCK: &str = include_str!(concat!(env!("CARGO_MANIFEST_DIR"), "/Cargo.lock"));

/// Liefert alle (name, version)-Paare der `[[package]]`-Blöcke.
fn packages(lock: &str) -> Vec<(String, String)> {
    let mut result = Vec::new();
    let mut name: Option<String> = None;
    let mut in_package = false;
    for line in lock.lines() {
        let line = line.trim();
        if line == "[[package]]" {
            in_package = true;
            name = None;
        } else if line.starts_with('[') {
            in_package = false;
        } else if in_package {
            if let Some(v) = line.strip_prefix("name = ") {
                name = Some(v.trim_matches('"').to_string());
            } else if let Some(v) = line.strip_prefix("version = ") {
                if let Some(n) = name.take() {
                    result.push((n, v.trim_matches('"').to_string()));
                }
            }
        }
    }
    result
}

fn zip_major_versions(lock: &str) -> Vec<(String, u64)> {
    packages(lock)
        .into_iter()
        .filter(|(name, _)| name == "zip")
        .map(|(_, version)| {
            let major = version
                .split('.')
                .next()
                .and_then(|m| m.parse::<u64>().ok())
                .unwrap_or_else(|| panic!("Ungültige zip-Version in Cargo.lock: {version}"));
            (version, major)
        })
        .collect()
}

#[test]
fn zip_in_cargo_lock_ist_mindestens_version_9() {
    let zips = zip_major_versions(CARGO_LOCK);
    assert!(!zips.is_empty(), "kein zip-Paket in Cargo.lock gefunden");
    for (version, major) in zips {
        assert!(
            major >= 9,
            "zip {version} in Cargo.lock ist verwundbar, erwartet wird >= 9.0.0"
        );
    }
}

#[test]
fn parser_erkennt_veraltete_zip_version() {
    let lock = "[[package]]\nname = \"zip\"\nversion = \"4.6.1\"\nsource = \"x\"\n\n\
                [[package]]\nname = \"zip\"\nversion = \"9.9.0\"\n";
    let majors: Vec<u64> = zip_major_versions(lock).into_iter().map(|(_, m)| m).collect();
    assert_eq!(majors, vec![4, 9]);
}
