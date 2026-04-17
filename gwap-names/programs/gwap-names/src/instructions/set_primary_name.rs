use crate::{error::GnsError, state::ReverseRecord};
use anchor_lang::prelude::*;

#[derive(Accounts)]
pub struct SetPrimaryName<'info> {
    #[account(
        mut,
        seeds = [b"reverse", owner.key().as_ref()],
        bump = reverse_record.bump
    )]
    pub reverse_record: Account<'info, ReverseRecord>,

    pub owner: Signer<'info>,
}

pub fn handler(ctx: Context<SetPrimaryName>, name: String) -> Result<()> {
    require!(name.len() <= 32, GnsError::NameTooLong);
    ctx.accounts.reverse_record.name = name;
    Ok(())
}
