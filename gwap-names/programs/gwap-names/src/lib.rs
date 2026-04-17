use anchor_lang::prelude::*;

pub mod error;
pub mod instructions;
pub mod state;
pub mod utils;

use instructions::*;

declare_id!("GNS1111111111111111111111111111111111111111");

#[program]
pub mod gwap_names {
    use super::*;

    pub fn initialize_registry(
        ctx: Context<InitializeRegistry>,
        fee_lamports: u64,
        treasury: Pubkey,
    ) -> Result<()> {
        instructions::initialize_registry::handler(ctx, fee_lamports, treasury)
    }

    pub fn register_name(
        ctx: Context<RegisterName>,
        name: String,
        metadata_uri: String,
    ) -> Result<()> {
        instructions::register_name::handler(ctx, name, metadata_uri)
    }

    pub fn transfer_name(ctx: Context<TransferName>, new_owner: Pubkey) -> Result<()> {
        instructions::transfer_name::handler(ctx, new_owner)
    }

    pub fn update_metadata(ctx: Context<UpdateMetadata>, metadata_uri: String) -> Result<()> {
        instructions::update_metadata::handler(ctx, metadata_uri)
    }

    pub fn set_primary_name(ctx: Context<SetPrimaryName>, name: String) -> Result<()> {
        instructions::set_primary_name::handler(ctx, name)
    }

    pub fn release_name(ctx: Context<ReleaseName>) -> Result<()> {
        instructions::release_name::handler(ctx)
    }

    pub fn update_registry_config(
        ctx: Context<UpdateRegistryConfig>,
        fee_lamports: Option<u64>,
        treasury: Option<Pubkey>,
    ) -> Result<()> {
        instructions::update_registry_config::handler(ctx, fee_lamports, treasury)
    }
}
