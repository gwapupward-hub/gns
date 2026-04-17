use anchor_lang::prelude::*;

#[account]
pub struct RegistryConfig {
    pub authority: Pubkey,
    pub treasury: Pubkey,
    pub fee_lamports: u64,
    pub total_registered: u64,
    pub bump: u8,
}

impl RegistryConfig {
    pub const LEN: usize = 8 + 32 + 32 + 8 + 8 + 1;
}

#[account]
pub struct NameRecord {
    pub owner: Pubkey,
    pub name: String,          // max 32 chars
    pub metadata_uri: String,  // max 200 chars
    pub registered_at: i64,
    pub updated_at: i64,
    pub bump: u8,
}

impl NameRecord {
    pub const LEN: usize = 8 + 32 + (4 + 32) + (4 + 200) + 8 + 8 + 1;
}

#[account]
pub struct ReverseRecord {
    pub name: String, // max 32 chars
    pub bump: u8,
}

impl ReverseRecord {
    pub const LEN: usize = 8 + (4 + 32) + 1;
}

#[event]
pub struct NameRegistered {
    pub name: String,
    pub owner: Pubkey,
    pub metadata_uri: String,
    pub timestamp: i64,
}

#[event]
pub struct NameTransferred {
    pub name: String,
    pub from: Pubkey,
    pub to: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct NameReleased {
    pub name: String,
    pub owner: Pubkey,
    pub timestamp: i64,
}
