use anchor_lang::prelude::*;

#[error_code]
pub enum GnsError {
    #[msg("Name already registered")]
    NameAlreadyRegistered,
    #[msg("Name not found")]
    NameNotFound,
    #[msg("Unauthorized — not the name owner")]
    Unauthorized,
    #[msg("Name contains invalid characters (lowercase alphanumeric and hyphens only)")]
    InvalidNameCharacters,
    #[msg("Name too short (minimum 1 character)")]
    NameTooShort,
    #[msg("Name too long (maximum 32 characters)")]
    NameTooLong,
    #[msg("Name cannot start or end with a hyphen")]
    InvalidNameHyphen,
    #[msg("Metadata URI too long (maximum 200 characters)")]
    MetadataUriTooLong,
    #[msg("Insufficient fee payment")]
    InsufficientFee,
    #[msg("Invalid treasury account")]
    InvalidTreasury,
    #[msg("Registry already initialized")]
    RegistryAlreadyInitialized,
    #[msg("Arithmetic overflow")]
    Overflow,
}
