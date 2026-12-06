/** Credit arithmetic only; authoritative enforcement must use an atomic database operation. */
export const AI_MESSAGE_CREDIT_COST = 1;
export const AI_INITIAL_CREDITS = 20;
export const AI_REFILL_CREDITS = 20;

export interface AiCreditState {
  balance: number;
  /** Epoch milliseconds identifying the last Brasilia calendar day credited. */
  renewedAt: number;
}

function brasiliaDayIndex(timestamp: number): number {
  if (!Number.isSafeInteger(timestamp)) throw new Error("Invalid credit timestamp");
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(timestamp));
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const year = Number(values["year"]);
  const month = Number(values["month"]);
  const day = Number(values["day"]);
  if (!year || !month || !day) throw new Error("Unable to resolve Brasilia calendar date");
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

/**
 * Reset the balance to the daily amount once a new America/Sao_Paulo calendar
 * day starts; unused credits do not carry over. Use this only for presentation/testing, never enforcement.
 */
export function renewAiCredits(state: AiCreditState, now: number, refillAmount = AI_REFILL_CREDITS): AiCreditState {
  if (!Number.isSafeInteger(state.balance) || state.balance < 0 ||
      !Number.isSafeInteger(refillAmount) || refillAmount < 0 ||
      !Number.isSafeInteger(state.renewedAt) || !Number.isSafeInteger(now)) {
    throw new Error("Invalid credit state");
  }
  const elapsedDays = Math.max(0, brasiliaDayIndex(now) - brasiliaDayIndex(state.renewedAt));
  const balance = elapsedDays ? refillAmount : state.balance;
  if (!Number.isSafeInteger(balance)) throw new Error("Credit balance overflow");
  return { balance, renewedAt: elapsedDays ? now : state.renewedAt };
}

export function spendAiMessageCredit(state: AiCreditState): AiCreditState {
  if (!Number.isSafeInteger(state.balance) || state.balance < AI_MESSAGE_CREDIT_COST) {
    throw new Error("Insufficient credits");
  }
  return { ...state, balance: state.balance - AI_MESSAGE_CREDIT_COST };
}
