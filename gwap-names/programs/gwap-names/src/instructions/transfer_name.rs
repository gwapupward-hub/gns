use crate::{
    error::GnsError,
    state::{NameRecord, NameTransferred, ReverseRecord},
};
use anchor_lang::prelude::*;

#[derive(Accounts)]
pub struct TransferName<'info> {
    #[account(
        mut,
        seeds = [b"name", name_record.name.as_bytes()],
        bump = name_record.bump,
        has_one = owner @ GnsError::Unauthorized
    )]
    pub name_record: Account<'info, NameRecord>,

    // Close the sender's reverse record
    #[account(
        mut,
        seeds = [b"reverse", owner.key().as_ref()],
        bump = old_reverse.bump,
        close = owner
    )]
    pub old_reverse: Account<'info, ReverseRecord>,

    // Init the receiver's reverse record
    #[account(
        init,
        payer = owner,
        space = ReverseRecord::LEN,
        seeds = [b"reverse", new_owner.key().as_ref()],
        bump
    )]
    pub new_reverse: Account<'info, ReverseRecord>,

    #[account(mut)]
    pub owner: Signer<'info>,

    /// CHECK: target wallet — validated by PDA seed derivation
    pub new_owner: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<TransferName>, new_owner: Pubkey) -> Result<()> {
    let clock = Clock::get()?;
    let name = ctx.accounts.name_record.name.clone();

    ctx.accounts.name_record.owner = new_owner;
    ctx.accounts.name_record.updated_at = clock.unix_timestamp;

    ctx.accounts.new_reverse.name = name.clone();
    ctx.accounts.new_reverse.bump = ctx.bumps.new_reverse;

    emit!(NameTransferred {
        name,
        from: ctx.accounts.owner.key(),
        to: new_owner,
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
