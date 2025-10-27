import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { expect } from "chai";
import { CuProfiler } from "../target/types/cu_profiler";

describe("CU Profiler - Full Integration", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.CuProfiler as Program<CuProfiler>;

  it("profiles compute units and generates structured output", async () => {
    console.log("\n🔍 Running CU Profiler...\n");

    const tx = await program.methods
      .profileCu()
      .accounts({
        signer: provider.wallet.publicKey,
      })
      .transaction();

    // Simulate to capture logs
    const response = await provider.connection.simulateTransaction(tx, [
      (provider.wallet as anchor.Wallet).payer,
    ]);

    if (response.value.err) {
      console.error("❌ Transaction failed:", response.value.err);
      throw new Error("Simulation failed");
    }

    const logs = response.value.logs || [];
    const cuMetrics = parseCuLogs(logs);

    // Display comprehensive results
    console.log("=".repeat(60));
    console.log("📊 CU PROFILER ANALYSIS RESULTS");
    console.log("=".repeat(60));

    if (cuMetrics.totalConsumed) {
      console.log(`\n🎯 TOTAL CUs CONSUMED: ${cuMetrics.totalConsumed.toLocaleString()}`);
      
      const feeEstimate = (cuMetrics.totalConsumed / 1_000_000) * 0.000005;
      console.log(`💰 Estimated Fee: ${feeEstimate.toFixed(9)} SOL`);
    }

    console.log("\n📋 DETAILED BREAKDOWN:\n");

    if (cuMetrics.accountLoadConsumed !== undefined) {
      console.log(
        `   1️⃣  Account Load & Deserialization: ${cuMetrics.accountLoadConsumed.toLocaleString()} CU`
      );
    }

    if (cuMetrics.mathCalcConsumed !== undefined) {
      console.log(
        `   2️⃣  Math & Price Calculations: ${cuMetrics.mathCalcConsumed.toLocaleString()} CU`
      );
    }

    if (cuMetrics.cryptoConsumed !== undefined) {
      console.log(
        `   3️⃣  Cryptographic Operations: ${cuMetrics.cryptoConsumed.toLocaleString()} CU`
      );
    }

    if (cuMetrics.tokenTransferConsumed !== undefined) {
      console.log(
        `   4️⃣  Token Transfers: ${cuMetrics.tokenTransferConsumed.toLocaleString()} CU`
      );
    }

    if (cuMetrics.eventProcessConsumed !== undefined) {
      console.log(
        `   5️⃣  Event Processing: ${cuMetrics.eventProcessConsumed.toLocaleString()} CU`
      );
    }

    if (cuMetrics.systemOpsConsumed !== undefined) {
      console.log(
        `   6️⃣  System Operations: ${cuMetrics.systemOpsConsumed.toLocaleString()} CU`
      );
    }

    console.log("\n" + "=".repeat(60) + "\n");

    // Export logs for API testing
    console.log("📤 Raw logs for API integration:\n");
    const profileLogs = logs.filter(log => log.includes("CU_PROFILE"));
    console.log(profileLogs.join("\n"));
    console.log("\n");

    // Assertions
    expect(cuMetrics.totalConsumed).to.be.greaterThan(0);
    expect(cuMetrics.accountLoadConsumed).to.be.greaterThan(0);
    expect(cuMetrics.mathCalcConsumed).to.be.greaterThan(0);
    expect(cuMetrics.cryptoConsumed).to.be.greaterThan(0);
    expect(cuMetrics.tokenTransferConsumed).to.be.greaterThan(0);
    expect(cuMetrics.eventProcessConsumed).to.be.greaterThan(0);
    expect(cuMetrics.systemOpsConsumed).to.be.greaterThan(0);
  });
});

interface CuMetrics {
  instructionStart?: number;
  instructionEnd?: number;
  accountLoadConsumed?: number;
  mathCalcConsumed?: number;
  cryptoConsumed?: number;
  tokenTransferConsumed?: number;
  eventProcessConsumed?: number;
  systemOpsConsumed?: number;
  totalConsumed?: number;
}

function parseCuLogs(logs: string[]): CuMetrics {
  const metrics: CuMetrics = {};

  for (const log of logs) {
    const match = log.match(/CU_PROFILE:\s*(\w+):\s*(\d+)/);
    if (match) {
      const key = match[1];
      const value = parseInt(match[2], 10);

      switch (key) {
        case "INSTRUCTION_START":
          metrics.instructionStart = value;
          break;
        case "INSTRUCTION_END":
          metrics.instructionEnd = value;
          break;
        case "ACCOUNT_LOAD_CONSUMED":
          metrics.accountLoadConsumed = value;
          break;
        case "MATH_CALC_CONSUMED":
          metrics.mathCalcConsumed = value;
          break;
        case "CRYPTO_CONSUMED":
          metrics.cryptoConsumed = value;
          break;
        case "TOKEN_TRANSFER_CONSUMED":
          metrics.tokenTransferConsumed = value;
          break;
        case "EVENT_PROCESS_CONSUMED":
          metrics.eventProcessConsumed = value;
          break;
        case "SYSTEM_OPS_CONSUMED":
          metrics.systemOpsConsumed = value;
          break;
        case "TOTAL_CONSUMED":
          metrics.totalConsumed = value;
          break;
      }
    }
  }

  return metrics;
}