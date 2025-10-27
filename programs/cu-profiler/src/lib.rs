use anchor_lang::prelude::*;
use solana_program::log::sol_log;

declare_id!("Cu1111111111111111111111111111111111111111");

#[program]
pub mod cu_profiler {
    use super::*;

    /// Main profiling instruction that measures CU consumption across multiple operations
    pub fn profile_cu(ctx: Context<ProfileCu>) -> Result<()> {
        let initial_cu = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: INSTRUCTION_START: {}", initial_cu));

        // ============================================================
        // BLOCK 1: Account Loading & Deserialization Simulation
        // ============================================================
        let cu_before_accounts = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: ACCOUNT_LOAD_START: {}", cu_before_accounts));

        // Simulate account data loading
        let mut account_data: Vec<u8> = Vec::with_capacity(500);
        for i in 0..500 {
            account_data.push((i % 256) as u8);
        }
        
        let cu_after_accounts = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: ACCOUNT_LOAD_END: {}", cu_after_accounts));
        sol_log(&format!(
            "CU_PROFILE: ACCOUNT_LOAD_CONSUMED: {}",
            cu_before_accounts.saturating_sub(cu_after_accounts)
        ));

        // ============================================================
        // BLOCK 2: Price Calculation & Math Operations
        // ============================================================
        let cu_before_math = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: MATH_CALC_START: {}", cu_before_math));

        let mut price: u64 = 1_000_000;
        for i in 0..1000 {
            price = price
                .wrapping_mul(1001)
                .wrapping_div(1000)
                .wrapping_add(i);
        }

        let cu_after_math = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: MATH_CALC_END: {}", cu_after_math));
        sol_log(&format!(
            "CU_PROFILE: MATH_CALC_CONSUMED: {}",
            cu_before_math.saturating_sub(cu_after_math)
        ));

        // ============================================================
        // BLOCK 3: Cryptographic Operations (SHA256)
        // ============================================================
        let cu_before_crypto = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: CRYPTO_START: {}", cu_before_crypto));

        use sha2::{Sha256, Digest};
        let mut hasher = Sha256::new();
        for chunk in account_data.chunks(64) {
            hasher.update(chunk);
        }
        let _hash_result = hasher.finalize();

        let cu_after_crypto = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: CRYPTO_END: {}", cu_after_crypto));
        sol_log(&format!(
            "CU_PROFILE: CRYPTO_CONSUMED: {}",
            cu_before_crypto.saturating_sub(cu_after_crypto)
        ));

        // ============================================================
        // BLOCK 4: Token Transfer Simulation (Memory Operations)
        // ============================================================
        let cu_before_transfer = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: TOKEN_TRANSFER_START: {}", cu_before_transfer));

        let mut balances: Vec<u64> = vec![1000, 2000, 3000, 4000, 5000];
        for i in 0..500 {
            let idx = i % 5;
            balances[idx] = balances[idx].wrapping_add(i as u64);
        }

        let cu_after_transfer = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: TOKEN_TRANSFER_END: {}", cu_after_transfer));
        sol_log(&format!(
            "CU_PROFILE: TOKEN_TRANSFER_CONSUMED: {}",
            cu_before_transfer.saturating_sub(cu_after_transfer)
        ));

        // ============================================================
        // BLOCK 5: Event Processing Simulation
        // ============================================================
        let cu_before_events = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: EVENT_PROCESS_START: {}", cu_before_events));

        let mut event_queue: Vec<u64> = Vec::with_capacity(200);
        for i in 0..200 {
            event_queue.push(i * 7 + 13);
        }
        let _sum: u64 = event_queue.iter().sum();

        let cu_after_events = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: EVENT_PROCESS_END: {}", cu_after_events));
        sol_log(&format!(
            "CU_PROFILE: EVENT_PROCESS_CONSUMED: {}",
            cu_before_events.saturating_sub(cu_after_events)
        ));

        // ============================================================
        // BLOCK 6: System Operations & Rent Calculations
        // ============================================================
        let cu_before_system = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: SYSTEM_OPS_START: {}", cu_before_system));

        let mut rent_calc: u64 = 0;
        for i in 0..100 {
            rent_calc = rent_calc.wrapping_add((i * 1234567) % 9999);
        }

        let cu_after_system = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: SYSTEM_OPS_END: {}", cu_after_system));
        sol_log(&format!(
            "CU_PROFILE: SYSTEM_OPS_CONSUMED: {}",
            cu_before_system.saturating_sub(cu_after_system)
        ));

        // Final summary
        let final_cu = get_remaining_cu();
        sol_log(&format!("CU_PROFILE: INSTRUCTION_END: {}", final_cu));
        sol_log(&format!(
            "CU_PROFILE: TOTAL_CONSUMED: {}",
            initial_cu.saturating_sub(final_cu)
        ));

        msg!("CU_PROFILE: COMPUTATION_RESULT: {}", price.wrapping_add(rent_calc));

        Ok(())
    }
}

/// Helper function to get remaining compute units
/// Uses Solana BPF register r11 which holds the current compute budget
#[inline(never)]
fn get_remaining_cu() -> u64 {
    #[cfg(target_os = "solana")]
    {
        let cu: u64;
        unsafe {
            core::arch::asm!(
                "mov {}, r11",
                out(reg) cu,
                options(readonly, nostack)
            );
        }
        cu
    }

    #[cfg(not(target_os = "solana"))]
    {
        // For testing, return simulated values
        use std::sync::atomic::{AtomicU64, Ordering};
        static SIMULATED_CU: AtomicU64 = AtomicU64::new(200_000);
        SIMULATED_CU.fetch_sub(1000, Ordering::Relaxed)
    }
}

#[derive(Accounts)]
pub struct ProfileCu {
    #[account(mut)]
    pub signer: Signer<'info>,
}