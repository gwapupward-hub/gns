use crate::{error::GnsError, state::RegistryConfig};
use anchor_lang::prelude::*;

#[derive(Accounts)]
pub struct UpdateRegistryConfig<'info> {
    #[account(
        mut,
        seeds = [b"registry"],
        bump = registry.bump,
        has_one = authority @ GnsError::Unauthorized
    )]
    pub registry: Account<'info, RegistryConfig>,

    pub authority: Signer<'info>,
}

pub fn handler(
    ctx: Context<UpdateRegistryConfig>,
    fee_lamports: Option<u64>,
    treasury: Option<Pubkey>,
) -> Result<()> {
    let registry = &mut ctx.accounts.registry;
    if let Some(fee) = fee_lamports {
        registry.fee_lamports = fee;
    }
    if let Some(t) = treasury {
        registry.treasury = t;
    }
    Ok(())
}
