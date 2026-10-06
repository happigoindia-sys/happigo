export type PricingInput = {
  packageAmountPaise: number;
  addonAmountsPaise: number[];
  feesAmountPaise?: number;
  advanceBps: number;
  commissionBps: number;
};

export function computePricing(input: PricingInput) {
  const addonsAmountPaise = input.addonAmountsPaise.reduce((a, b) => a + b, 0);
  const feesAmountPaise = input.feesAmountPaise ?? 0;
  const totalAmountPaise = input.packageAmountPaise + addonsAmountPaise + feesAmountPaise;
  const advanceAmountPaise = Math.round((totalAmountPaise * input.advanceBps) / 10_000);
  const remainingAmountPaise = totalAmountPaise - advanceAmountPaise;
  const commissionAmountPaise = Math.round((totalAmountPaise * input.commissionBps) / 10_000);
  return {
    packageAmountPaise: input.packageAmountPaise,
    addonsAmountPaise,
    feesAmountPaise,
    totalAmountPaise,
    advanceAmountPaise,
    remainingAmountPaise,
    commissionAmountPaise,
  };
}
