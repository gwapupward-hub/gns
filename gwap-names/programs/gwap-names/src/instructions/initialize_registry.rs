use crate::state::RegistryConfig;
use anchor_lang::prelude::*;

#[derive(Accounts)]
pub struct InitializeRegistry<'info> {
    #[account(
        init,
        payer = authority,
        space = RegistryConfig::LEN,
        seeds = [b"registry"],
        bump
    )]
    pub registry: Account<'info, RegistryConfig>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<InitializeRegistry>,
    fee_lamports: u64,
    treasury: Pubkey,
) -> Result<()> {
    let registry = &mut ctx.accounts.registry;
    registry.authority = ctx.accounts.authority.key();
    registry.treasury = treasury;
    registry.fee_lamports = fee_lamports;
    registry.total_registered = 0;
    registry.bump = ctx.bumps.registry;
    Ok(())
}
