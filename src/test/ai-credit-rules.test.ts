import { describe, expect, it } from "vitest";
import { AI_INITIAL_CREDITS, renewAiCredits, spendAiMessageCredit } from "@/lib/ai-credit-rules";

const midnightBeforeBrasilia = Date.parse("2024-01-02T02:59:59Z");
const midnightBrasilia = Date.parse("2024-01-02T03:00:00Z");
const dayBeforeBrasilia = Date.parse("2024-01-01T12:00:00Z");

// Refill quantities here are test inputs, not a production quota.
describe("AI credit rules", () => {
  it("allows exactly 20 initial messages before exhausting the initial balance", () => {
    let state = { balance: AI_INITIAL_CREDITS, renewedAt: 0 };
    for (let index = 0; index < 20; index++) state = spendAiMessageCredit(state);
    expect(state.balance).toBe(0);
    expect(() => spendAiMessageCredit(state)).toThrow("Insufficient credits");
  });
  it("charges exactly one credit per message", () => {
    expect(spendAiMessageCredit({ balance: 7, renewedAt: 0 }).balance).toBe(6);
  });
  it("renews exactly 20 at midnight in Brasília on a new calendar day", () => {
    expect(renewAiCredits({ balance: 7, renewedAt: dayBeforeBrasilia }, midnightBrasilia, 20)).toEqual({ balance: 20, renewedAt: midnightBrasilia });
  });
  it("does not renew before midnight in Brasília", () => {
    expect(renewAiCredits({ balance: 7, renewedAt: dayBeforeBrasilia }, midnightBeforeBrasilia, 3).balance).toBe(7);
  });
  it("does not grant twice when the renewed state is read again", () => {
    const renewed = renewAiCredits({ balance: 7, renewedAt: dayBeforeBrasilia }, midnightBrasilia, 3);
    expect(renewAiCredits(renewed, midnightBrasilia, 3)).toEqual(renewed);
  });
  it("rejects a message with no credits", () => {
    expect(() => spendAiMessageCredit({ balance: 0, renewedAt: 0 })).toThrow("Insufficient credits");
  });
  it("does not grant credits when time moves backwards", () => {
    expect(renewAiCredits({ balance: 7, renewedAt: midnightBrasilia }, dayBeforeBrasilia, 3)).toEqual({ balance: 7, renewedAt: midnightBrasilia });
  });
});
