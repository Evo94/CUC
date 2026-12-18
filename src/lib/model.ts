import type { IconName } from "@/components/PixelIcon";

/**
 * Cashopolis population maths, matching the in-game "Population" popup:
 *
 *   Taxed pop = Population x (1 + City Bonus) x (1 + Engagement)
 *
 * The Engagement multiplier (+25% from activity) is NOT always active, so this
 * tool DELIBERATELY EXCLUDES it. Every number in this app follows:
 *
 *   Your POP = Population x (1 + City Bonus)
 *
 * Building merge rules:
 *
 *  - Merging two identical buildings (same type, same level) produces ONE
 *    building whose POP is 2.5x the POP of ONE of the two merged buildings:
 *        mergedPop = 2.5 * popEach   (e.g. 2 x 1000 -> 1 x 2500)
 *    The two merged buildings are replaced entirely by the new one; the net
 *    base gain of a merge is +0.5x one building.
 *  - A building's boost % is granted ONCE per distinct (type, level) group.
 *    Two identical L1 buildings give the same boost as one L1 building.
 *  - After a merge the pair becomes a new, higher level:
 *      . owned exactly 2  -> the old level disappears, its boost is replaced
 *                            by the new level's boost
 *      . owned 3 or more  -> the old level stays AND the new level is added,
 *                            so the boost applies twice (one of them improved)
 *      . upgraded level already owned -> its boost is already active, the
 *                            merge only adds base POP (and may remove the old
 *                            boost if the last two are consumed)
 *
 * City Bonus % stacks additively.
 *
 * Worked example (3 buildings x 1000 POP, +1% each -> one upgrade to +1.2%):
 *   base stats:  3000 POP, +1% boost
 *   after merge: 2500 POP (new) + 1000 POP (leftover) = 3500 POP
 *                +1.2% (new level) + 1% (leftover level) = +2.2% boost
 */

/** merged building POP = 2.5x the POP of ONE of the two merged buildings */
export const MERGE_POP_FACTOR = 2.5;

export interface UpgradeOption {
  id: string;
  name: string;
  icon: IconName;
  /** POP of ONE building before the merge (read it in game) */
  popEach: number;
  /** how many identical buildings of this level you own (min 2 to merge) */
  owned: number;
  /** boost % of the level you merge FROM (read it in game) */
  boostBefore: number;
  /** boost % of the level you GET (read it in game) */
  boostAfter: number;
  /** tick if you already own the upgraded level (its boost is already active) */
  alreadyOwned: boolean;
  /** price of this upgrade in Upgrade Coins (read it in game) */
  cost: number;
}

export interface CityInputs {
  /** the big "Population" figure in the game popup, BEFORE bonuses */
  basePop: number;
  /** "City Bonus ... from buildings" % in the popup (engagement excluded) */
  cityBonus: number;
  /** Upgrade Coins available to spend */
  budget: number;
}

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

export const uid = () => Math.random().toString(36).slice(2, 10);

/** POP of the building you get from merging two buildings of popEach each. */
export const mergedPop = (popEach: number) =>
  Math.max(0, popEach) * MERGE_POP_FACTOR;

/** base POP added by the merge: merged building minus the two consumed ones (= 0.5x one building) */
export const deltaBase = (o: UpgradeOption) =>
  mergedPop(o.popEach) - 2 * Math.max(0, o.popEach);

/** change in City Bonus % produced by this single merge */
export function deltaBoost(o: UpgradeOption): number {
  const consumesLastTwo = o.owned <= 2;
  if (o.alreadyOwned) {
    // new level's boost is already active: only the old one may disappear
    return consumesLastTwo ? -Math.max(0, o.boostBefore) : 0;
  }
  // new level's boost is gained; the old one stays only if some are left
  return consumesLastTwo
    ? o.boostAfter - Math.max(0, o.boostBefore)
    : o.boostAfter;
}

/** "Your POP" right now = Population x (1 + City Bonus). Engagement excluded. */
export const currentPop = (city: CityInputs) =>
  Math.max(0, city.basePop) * (1 + Math.max(0, city.cityBonus) / 100);

/** "Your POP" after adding dBase base POP and dBoost boost points */
export const finalPopFor = (
  base: number,
  cityBonus: number,
  dBase: number,
  dBoost: number,
) => (base + dBase) * (1 + (cityBonus + dBoost) / 100);

/* ------------------------------------------------------------------ */
/* single-option evaluation                                            */
/* ------------------------------------------------------------------ */

export interface OptionResult {
  option: UpgradeOption;
  valid: boolean;
  merged: number;
  dBase: number;
  dBoost: number;
  /** city POP if you do ONLY this upgrade */
  finalPop: number;
  gain: number;
  gainPct: number;
  perCoin: number;
  affordable: boolean;
  /** extra coins needed if over budget */
  missing: number;
}

export function evaluateOption(
  o: UpgradeOption,
  city: CityInputs,
): OptionResult {
  const cost = Math.max(0, o.cost);
  const dBase = deltaBase(o);
  const dBoost = deltaBoost(o);
  const now = currentPop(city);
  const finalPop =
    city.basePop > 0
      ? finalPopFor(
          Math.max(0, city.basePop),
          Math.max(0, city.cityBonus),
          dBase,
          dBoost,
        )
      : 0;
  const gain = finalPop - now;
  return {
    option: o,
    valid: o.owned >= 2,
    merged: mergedPop(o.popEach),
    dBase,
    dBoost,
    finalPop,
    gain,
    gainPct: now > 0 ? (gain / now) * 100 : 0,
    perCoin: cost > 0 ? gain / cost : gain > 0 ? Infinity : 0,
    affordable: cost <= city.budget,
    missing: Math.max(0, cost - city.budget),
  };
}

/* ------------------------------------------------------------------ */
/* combination search: compare any group sizes                          */
/* ------------------------------------------------------------------ */

export interface ComboResult {
  options: UpgradeOption[];
  totalCost: number;
  dBase: number;
  dBoost: number;
  finalPop: number;
  gain: number;
  gainPct: number;
  perCoin: number;
}

export function evaluateCombo(
  options: UpgradeOption[],
  city: CityInputs,
): ComboResult {
  const totalCost = options.reduce((s, o) => s + Math.max(0, o.cost), 0);
  const dBase = options.reduce((s, o) => s + deltaBase(o), 0);
  const dBoost = options.reduce((s, o) => s + deltaBoost(o), 0);
  const now = currentPop(city);
  const finalPop =
    city.basePop > 0
      ? finalPopFor(
          Math.max(0, city.basePop),
          Math.max(0, city.cityBonus),
          dBase,
          dBoost,
        )
      : 0;
  const gain = finalPop - now;
  return {
    options,
    totalCost,
    dBase,
    dBoost,
    finalPop,
    gain,
    gainPct: now > 0 ? (gain / now) * 100 : 0,
    perCoin: totalCost > 0 ? gain / totalCost : gain > 0 ? Infinity : 0,
  };
}

export interface Comparison {
  /** best combination that fits the budget (null if nothing affordable) */
  best: ComboResult | null;
  bestSingle: ComboResult | null;
  bestPair: ComboResult | null;
  /** Affordable combinations grouped by exact size, best first in each group.
   * Index 0 contains singles, index 1 contains pairs, and so on. */
  bySize: ComboResult[][];
  /** top combinations within budget, best first */
  top: ComboResult[];
  /** best combination that costs MORE than the budget (worth saving for?) */
  saveFor: ComboResult | null;
  searched: number;
  exact: boolean;
}

/**
 * Tries every possible combination of the listed upgrades and keeps the one
 * with the highest final city POP. Exact search up to 18 options, greedy
 * fallback beyond that. Combos assume each option targets a different
 * building level, so base gains and boost gains simply add up.
 */
export function compareOptions(
  options: UpgradeOption[],
  city: CityInputs,
): Comparison {
  const valid = options.filter((o) => o.owned >= 2);
  const empty: Comparison = {
    best: null,
    bestSingle: null,
    bestPair: null,
    bySize: [],
    top: [],
    saveFor: null,
    searched: 0,
    exact: true,
  };
  if (!valid.length || city.basePop <= 0) return empty;

  const within: ComboResult[] = [];
  let saveFor: ComboResult | null = null;

  const consider = (combo: ComboResult) => {
    if (combo.totalCost <= city.budget) {
      within.push(combo);
    } else if (
      !saveFor ||
      combo.finalPop > saveFor.finalPop ||
      (combo.finalPop === saveFor.finalPop &&
        combo.totalCost < saveFor.totalCost)
    ) {
      saveFor = combo;
    }
  };

  let searched = 0;
  let exact = true;

  if (valid.length <= 18) {
    const n = valid.length;
    for (let mask = 1; mask < (1 << n); mask++) {
      const picked: UpgradeOption[] = [];
      for (let i = 0; i < n; i++) {
        if (mask & (1 << i)) picked.push(valid[i]);
      }
      consider(evaluateCombo(picked, city));
      searched++;
    }
  } else {
    // greedy fallback: accumulate upgrades by efficiency while they fit
    exact = false;
    const ranked = [...valid].sort(
      (a, b) =>
        evaluateOption(b, city).perCoin - evaluateOption(a, city).perCoin,
    );
    const acc: UpgradeOption[] = [];
    for (const o of ranked) {
      const test = evaluateCombo([...acc, o], city);
      searched++;
      if (test.totalCost <= city.budget && test.gain > 0) {
        acc.push(o);
        consider(test);
      }
    }
    for (const o of valid) {
      const single = evaluateCombo([o], city);
      searched++;
      consider(single);
    }
  }

  within.sort((a, b) => b.finalPop - a.finalPop || a.totalCost - b.totalCost);
  const best = within[0] ?? null;
  const bySize: ComboResult[][] = Array.from(
    { length: valid.length },
    () => [],
  );
  for (const combo of within) {
    bySize[combo.options.length - 1].push(combo);
  }
  const bestSingle = bySize[0]?.[0] ?? null;
  const bestPair = bySize[1]?.[0] ?? null;

  return {
    best,
    bestSingle,
    bestPair,
    bySize,
    top: within.slice(0, 10),
    saveFor,
    searched,
    exact,
  };
}

/* ------------------------------------------------------------------ */
/* formatting                                                          */
/* ------------------------------------------------------------------ */

export const fmt = (n: number) =>
  Math.round(n).toLocaleString("en-US", { maximumFractionDigits: 0 });

export const fmtPop = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (a >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (a >= 100_000) return `${(n / 1_000).toFixed(1)}K`;
  return fmt(n);
};

export const fmtCoins = (n: number) =>
  Math.round(n).toLocaleString("en-US", { maximumFractionDigits: 0 });

export const fmtSigned = (n: number) =>
  `${n >= 0 ? "+" : "−"}${fmtPop(Math.abs(n))}`;

export const fmtPct = (n: number) =>
  `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(1)}%`;

export const fmtBoostDelta = (n: number) =>
  n === 0 ? "±0%" : `${n > 0 ? "+" : "−"}${Math.abs(n)}%`;
