// update_metadata.rs
use crate::{error::GnsError, state::NameRecord};
use anchor_lang::prelude::*;

#[derive(Accounts)]
pub struct UpdateMetadata<'info> {
    #[account(
        mut,
        seeds = [b"name", name_record.name.as_bytes()],
        bump = name_record.bump,
        has_one = owner @ GnsError::Unauthorized
    )]
    pub name_record: Account<'info, NameRecord>,

    pub owner: Signer<'info>,
}

pub fn handler(ctx: Context<UpdateMetadata>, metadata_uri: String) -> Result<()> {
    require!(metadata_uri.len() <= 200, GnsError::MetadataUriTooLong);
    let record = &mut ctx.accounts.name_record;
    record.metadata_uri = metadata_uri;
    record.updated_at = Clock::get()?.unix_timestamp;
    Ok(())
}
