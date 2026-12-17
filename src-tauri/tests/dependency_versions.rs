//! Regression guards for Dependabot alerts: `zip` < 9.0.0 (alert #3) and
//! `glib` < 0.20.0 (alert #1) must not be in Cargo.lock.

const CARGO_LOCK: &str = include_str!(concat!(env!("CARGO_MANIFEST_DIR"), "/Cargo.lock"));

/// Returns the versions of all `[[package]]` blocks named `name`.
fn locked_versions(lock: &str, name: &str) -> Vec<String> {
    let mut versions = Vec::new();
    for block in lock.split("[[package]]").skip(1) {
        let mut pkg_name = None;
        let mut pkg_version = None;
        for line in block.lines() {
            let line = line.trim();
            if line.starts_with('[') {
                break;
            }
            if let Some(v) = line.strip_prefix("name = ") {
                pkg_name = Some(v.trim_matches('"').to_string());
            } else if let Some(v) = line.strip_prefix("version = ") {
                pkg_version = Some(v.trim_matches('"').to_string());
            }
        }
        if pkg_name.as_deref() == Some(name) {
            versions.push(pkg_version.expect("package without version in Cargo.lock"));
        }
    }
    versions
}

#[test]
fn zip_ist_mindestens_version_9() {
    for version in locked_versions(CARGO_LOCK, "zip") {
        let major: u64 = version
            .split('.')
            .next()
            .and_then(|m| m.parse().ok())
            .unwrap_or_else(|| panic!("unparsable zip version {version:?}"));
        assert!(
            major >= 9,
            "Cargo.lock enthält zip {version}; erforderlich ist >= 9.0.0 (Dependabot-Alert #3)"
        );
    }
}

#[test]
fn glib_ist_mindestens_version_0_20() {
    for version in locked_versions(CARGO_LOCK, "glib") {
        let mut parts = version.split('.').map(|p| p.parse::<u64>().ok());
        let (Some(Some(major)), Some(Some(minor))) = (parts.next(), parts.next()) else {
            panic!("unparsable glib version {version:?}");
        };
        assert!(
            (major, minor) >= (0, 20),
            "Cargo.lock enthält glib {version}; erforderlich ist >= 0.20.0 (Dependabot-Alert #1)"
        );
    }
}

#[test]
fn lockfile_parser_findet_pakete() {
    let lock = "[[package]]\nname = \"zip\"\nversion = \"4.6.1\"\n\n[[package]]\nname = \"zip\"\nversion = \"9.9.0\"\n\n[[package]]\nname = \"other\"\nversion = \"1.0.0\"\n";
    assert_eq!(locked_versions(lock, "zip"), vec!["4.6.1", "9.9.0"]);
    assert!(locked_versions(lock, "missing").is_empty());
}
