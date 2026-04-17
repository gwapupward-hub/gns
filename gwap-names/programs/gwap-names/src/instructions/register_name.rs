use crate::{
    error::GnsError,
    state::{NameRecord, NameRegistered, RegistryConfig, ReverseRecord},
    utils::{calculate_fee, validate_name},
};
use anchor_lang::{prelude::*, system_program};

#[derive(Accounts)]
#[instruction(name: String)]
pub struct RegisterName<'info> {
    #[account(mut, seeds = [b"registry"], bump = registry.bump)]
    pub registry: Account<'info, RegistryConfig>,

    #[account(
        init,
        payer = owner,
        space = NameRecord::LEN,
        seeds = [b"name", name.as_bytes()],
        bump
    )]
    pub name_record: Account<'info, NameRecord>,

    #[account(
        init,
        payer = owner,
        space = ReverseRecord::LEN,
        seeds = [b"reverse", owner.key().as_ref()],
        bump
    )]
    pub reverse_record: Account<'info, ReverseRecord>,

    #[account(mut)]
    pub owner: Signer<'info>,

    /// CHECK: treasury validated against registry config
    #[account(mut, constraint = treasury.key() == registry.treasury @ GnsError::InvalidTreasury)]
    pub treasury: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<RegisterName>, name: String, metadata_uri: String) -> Result<()> {
    validate_name(&name)?;
    require!(metadata_uri.len() <= 200, GnsError::MetadataUriTooLong);

    let fee = calculate_fee(ctx.accounts.registry.fee_lamports, name.len())?;

    // Transfer fee to treasury
    if fee > 0 {
        system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: ctx.accounts.owner.to_account_info(),
                    to: ctx.accounts.treasury.to_account_info(),
                },
            ),
            fee,
        )?;
    }

    let clock = Clock::get()?;

    let record = &mut ctx.accounts.name_record;
    record.owner = ctx.accounts.owner.key();
    record.name = name.clone();
    record.metadata_uri = metadata_uri.clone();
    record.registered_at = clock.unix_timestamp;
    record.updated_at = clock.unix_timestamp;
    record.bump = ctx.bumps.name_record;

    let reverse = &mut ctx.accounts.reverse_record;
    reverse.name = name.clone();
    reverse.bump = ctx.bumps.reverse_record;

    ctx.accounts.registry.total_registered = ctx
        .accounts
        .registry
        .total_registered
        .checked_add(1)
        .ok_or(GnsError::Overflow)?;

    emit!(NameRegistered {
        name,
        owner: ctx.accounts.owner.key(),
        metadata_uri,
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
