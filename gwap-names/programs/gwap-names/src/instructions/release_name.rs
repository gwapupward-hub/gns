use crate::{error::GnsError, state::{NameRecord, NameReleased, ReverseRecord}};
use anchor_lang::prelude::*;

#[derive(Accounts)]
pub struct ReleaseName<'info> {
    #[account(
        mut,
        seeds = [b"name", name_record.name.as_bytes()],
        bump = name_record.bump,
        has_one = owner @ GnsError::Unauthorized,
        close = owner
    )]
    pub name_record: Account<'info, NameRecord>,

    #[account(
        mut,
        seeds = [b"reverse", owner.key().as_ref()],
        bump = reverse_record.bump,
        close = owner
    )]
    pub reverse_record: Account<'info, ReverseRecord>,

    #[account(mut)]
    pub owner: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<ReleaseName>) -> Result<()> {
    let name = ctx.accounts.name_record.name.clone();
    emit!(NameReleased {
        name,
        owner: ctx.accounts.owner.key(),
        timestamp: Clock::get()?.unix_timestamp,
    });
    Ok(())
}
