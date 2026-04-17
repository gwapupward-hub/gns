use crate::error::GnsError;
use anchor_lang::prelude::*;

/// Validates a GNS name: lowercase alphanumeric + hyphens, 1–32 chars, no leading/trailing hyphens.
pub fn validate_name(name: &str) -> Result<()> {
    require!(!name.is_empty(), GnsError::NameTooShort);
    require!(name.len() <= 32, GnsError::NameTooLong);
    require!(
        !name.starts_with('-') && !name.ends_with('-'),
        GnsError::InvalidNameHyphen
    );
    require!(
        name.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-'),
        GnsError::InvalidNameCharacters
    );
    Ok(())
}

/// Fee calculation — flat for now, extensible for tiered pricing by name length.
pub fn calculate_fee(base_fee: u64, _name_len: usize) -> Result<u64> {
    Ok(base_fee)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn valid_names() {
        assert!(validate_name("papi").is_ok());
        assert!(validate_name("gwap-score").is_ok());
        assert!(validate_name("dimi42").is_ok());
        assert!(validate_name("a").is_ok());
    }

    #[test]
    fn invalid_names() {
        assert!(validate_name("").is_err());
        assert!(validate_name("-gwap").is_err());
        assert!(validate_name("gwap-").is_err());
        assert!(validate_name("GWAP").is_err());
        assert!(validate_name("gwap.name").is_err());
        assert!(validate_name(&"a".repeat(33)).is_err());
    }
}
