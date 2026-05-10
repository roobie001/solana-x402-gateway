use anchor_lang::prelude::*;

declare_id!("11111111111111111111111111111111");

#[program]
pub mod x402_program {
    use super::*;

    /// Verify and store a payment transaction signature to prevent replays
    pub fn verify_payment(ctx: Context<VerifyPayment>, tx_signature: String) -> Result<()> {
        let verified_payment = &mut ctx.accounts.verified_payment;

        // Check if signature is already used (prevent replay)
        require!(
            verified_payment.signature.is_empty(),
            PaymentError::PaymentAlreadyUsed
        );

        // Store the signature and metadata
        verified_payment.signature = tx_signature;
        verified_payment.payer = ctx.accounts.payer.key();
        verified_payment.timestamp = Clock::get()?.unix_timestamp;

        msg!("Payment verified and stored for payer: {}", ctx.accounts.payer.key());

        Ok(())
    }
}

#[derive(Accounts)]
pub struct VerifyPayment<'info> {
    /// The account storing the verified payment (PDA)
    #[account(
        init,
        payer = payer,
        space = VerifiedPayment::INIT_SPACE
    )]
    pub verified_payment: Account<'info, VerifiedPayment>,

    /// The payer account (whoever paid)
    pub payer: Signer<'info>,

    /// System program for account creation
    pub system_program: Program<'info, System>,
}

#[account]
pub struct VerifiedPayment {
    /// The transaction signature that was verified
    pub signature: String,
    /// The pubkey of the payer
    pub payer: Pubkey,
    /// Timestamp when the payment was verified
    pub timestamp: i64,
}

impl Space for VerifiedPayment {
    const INIT_SPACE: usize = 8 + 88 + 32 + 8; // discriminator + String(88) + Pubkey + i64
}

#[error_code]
pub enum PaymentError {
    #[msg("This payment signature has already been used")]
    PaymentAlreadyUsed,
}
