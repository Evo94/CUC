import { useEffect, useMemo, useState } from "react";
import { HowItWorks } from "@/components/HowItWorks";
import { OptionCard } from "@/components/OptionCard";
import { PixelIcon, type IconName } from "@/components/PixelIcon";
import { ResultsPanel } from "@/components/ResultsPanel";
import { SetupPanel } from "@/components/SetupPanel";
import {
  compareOptions,
  currentPop,
  evaluateOption,
  fmt,
  fmtCoins,
  fmtPop,
  fmtSigned,
  uid,
  type CityInputs,
  type UpgradeOption,
} from "@/lib/model";

const KEY = "merge-compare-v2";
const LEGACY_KEY = "merge-compare-v1";
const STORAGE_VERSION = 3;

interface State {
  city: CityInputs;
  options: UpgradeOption[];
}

interface SavedState {
  version?: number;
  city?: Record<string, number>;
  options?: UpgradeOption[];
}

const createEmptyState = (): State => ({
  city: { basePop: 0, cityBonus: 0, budget: 0 },
  options: [],
});

/** demo city = the figures of the in-game "Population" popup (40.047 x 1.364) */
const DEMO: State = {
  city: { basePop: 40047, cityBonus: 36.35, budget: 15000 },
  options: [
    {
      id: "o1",
      name: "Cottage L2 → L3",
      icon: "house",
      popEach: 600,
      owned: 3,
      boostBefore: 9,
      boostAfter: 14,
      alreadyOwned: false,
      cost: 6000,
    },
    {
      id: "o2",
      name: "Farm L1 → L2",
      icon: "farm",
      popEach: 90,
      owned: 5,
      boostBefore: 3,
      boostAfter: 6,
      alreadyOwned: false,
      cost: 1200,
    },
    {
      id: "o3",
      name: "Mine L2 → L3",
      icon: "mine",
      popEach: 1000,
      owned: 2,
      boostBefore: 12,
      boostAfter: 18,
      alreadyOwned: false,
      cost: 12000,
    },
    {
      id: "o4",
      name: "Tower L3 → L4",
      icon: "tower",
      popEach: 2000,
      owned: 2,
      boostBefore: 18,
      boostAfter: 26,
      alreadyOwned: false,
      cost: 24000,
    },
  ],
};

/** Identify the example saved by earlier versions, without hiding player data. */
function isDemoState(value: SavedState): boolean {
  const city = value.city;
  const options = value.options;
  if (!city || !options) return false;

  return (
    city.basePop === DEMO.city.basePop &&
    city.cityBonus === DEMO.city.cityBonus &&
    city.budget === DEMO.city.budget &&
    options.length === DEMO.options.length &&
    options.every((option, index) => {
      const demo = DEMO.options[index];
      return (
        option.id === demo.id &&
        option.name === demo.name &&
        option.icon === demo.icon &&
        option.popEach === demo.popEach &&
        option.owned === demo.owned &&
        option.boostBefore === demo.boostBefore &&
        option.boostAfter === demo.boostAfter &&
        option.alreadyOwned === demo.alreadyOwned &&
        option.cost === demo.cost
      );
    })
  );
}

/** quick-add templates: icon + name only — every number is typed from the game */
const PRESETS: { name: string; icon: IconName }[] = [
  { name: "House", icon: "house" },
  { name: "Farm", icon: "farm" },
  { name: "Mine", icon: "mine" },
  { name: "Tower", icon: "tower" },
  { name: "Factory", icon: "factory" },
  { name: "Market", icon: "market" },
  { name: "Temple", icon: "temple" },
  { name: "Hotel", icon: "hotel" },
];

function loadState(): State {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return createEmptyState();

    const parsed = JSON.parse(raw) as SavedState;
    if (!parsed || !parsed.city || !Array.isArray(parsed.options)) {
      return createEmptyState();
    }

    // Earlier versions saved the built-in example without a version. Discard
    // only that exact example; real player data is migrated and preserved.
    if (parsed.version !== STORAGE_VERSION && isDemoState(parsed)) {
      return createEmptyState();
    }

    const c = parsed.city;
    // v1 saved "cityPop" = POP shown in game (already boosted) and "totalBoost"
    const cityBonus = Math.max(0, c.cityBonus ?? c.totalBoost ?? 0);
    const basePop = Math.max(
      0,
      c.basePop ?? (c.cityPop ? c.cityPop / (1 + cityBonus / 100) : 0),
    );

    return {
      city: {
        basePop,
        cityBonus,
        budget: Math.max(0, c.budget ?? 0),
      },
      options: parsed.options.map((o) => ({
        id: o.id ?? uid(),
        name: o.name ?? "",
        icon: o.icon ?? "house",
        popEach: o.popEach ?? 0,
        owned: o.owned ?? 0,
        boostBefore: o.boostBefore ?? 0,
        boostAfter: o.boostAfter ?? 0,
        alreadyOwned: o.alreadyOwned ?? false,
        cost: o.cost ?? 0,
      })),
    };
  } catch {
    return createEmptyState();
  }
}

export default function App() {
  const [state, setState] = useState<State>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ ...state, version: STORAGE_VERSION }),
      );
    } catch {
      /* storage disabled */
    }
  }, [state]);

  const singles = useMemo(
    () => state.options.map((o) => evaluateOption(o, state.city)),
    [state.options, state.city],
  );

  const comparison = useMemo(
    () => compareOptions(state.options, state.city),
    [state.options, state.city],
  );

  const bestIds = useMemo(
    () => new Set(comparison.best?.options.map((o) => o.id) ?? []),
    [comparison.best],
  );

  const addOption = (preset?: (typeof PRESETS)[number]) => {
    const n = state.options.length + 1;
    setState((s) => ({
      ...s,
      options: [
        ...s.options,
        {
          id: uid(),
          name: preset ? `${preset.name} L1 → L2` : `Upgrade ${n}`,
          icon: preset?.icon ?? "house",
          // numbers are never invented: type what the game shows
          popEach: 0,
          owned: 0,
          boostBefore: 0,
          boostAfter: 0,
          alreadyOwned: false,
          cost: 0,
        },
      ],
    }));
  };

  const updateOption = (id: string, next: UpgradeOption) =>
    setState((s) => ({
      ...s,
      options: s.options.map((o) => (o.id === id ? next : o)),
    }));

  const removeOption = (id: string) =>
    setState((s) => ({
      ...s,
      options: s.options.filter((o) => o.id !== id),
    }));

  const duplicateOption = (id: string) =>
    setState((s) => {
      const src = s.options.find((o) => o.id === id);
      if (!src) return s;
      const copy = { ...src, id: uid(), name: `${src.name} (2nd)` };
      const i = s.options.findIndex((o) => o.id === id);
      return {
        ...s,
        options: [
          ...s.options.slice(0, i + 1),
          copy,
          ...s.options.slice(i + 1),
        ],
      };
    });

  const best = comparison.best;
  const now = currentPop(state.city);

  return (
    <div className="min-h-screen">
      {/* ---------------------------------------------------------- hero */}
      <header className="relative overflow-hidden border-b-[6px] border-ink">
        <div className="absolute inset-0">
          <img
            src="/hero-city.png"
            alt=""
            className="h-full w-full object-cover object-[62%_58%] opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-night via-night/90 to-night/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/80 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-[1400px] px-4 pt-8 pb-10 sm:pt-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[560px]">
              <span className="chip bg-gold text-ink">
                Cashopolis · upgrade comparator
              </span>
              <h1 className="title-stroke panel-head mt-3 text-[38px] leading-[0.95] text-gold sm:text-[56px]">
                Cashopolis Upgrade Comparator
              </h1>
              <p className="mt-3 text-[15px] font-bold leading-snug text-cream/85">
                Add every upgrade you could do — POP, boosts and price in
                Upgrade Coins, exactly as the game shows them. Results follow
                the game formula, Population × (1 + City Bonus), with the
                Engagement boost left out (it is not always active). The
                comparator tries every combination and compares any groups —
                3 vs 1, 3 vs 2, 2 vs 2 and more — to find the best use of your
                coins.
              </p>
            </div>

            <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:grid-cols-4">
              {[
                { l: "Your POP now", v: fmtPop(now) },
                { l: "City bonus", v: `+${state.city.cityBonus}%` },
                {
                  l: "Best final POP",
                  v: best ? fmtPop(best.finalPop) : "—",
                },
                {
                  l: "Coins",
                  v: `${fmtCoins(state.city.budget)} 🪙`,
                },
              ].map((s) => (
                <div
                  key={s.l}
                  className="rounded-2xl border-[3px] border-ink bg-night2/85 px-3 py-2 backdrop-blur-sm"
                >
                  <div className="label text-cream/60">{s.l}</div>
                  <div className="panel-head text-[19px] text-gold">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ---------------------------------------------------------- body */}
      <main className="mx-auto max-w-[1400px] px-4 pt-8 pb-28 lg:pb-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* left column */}
          <div className="space-y-5 lg:col-span-7">
            <SetupPanel
              city={state.city}
              onChange={(city) => setState((s) => ({ ...s, city }))}
              onDemo={() => setState(DEMO)}
              onReset={() => setState(createEmptyState())}
            />

            <div className="panel p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="panel-head text-[20px]">Upgrade options</h2>
                  <p className="text-[12px] font-bold opacity-60">
                    {state.options.length} option
                    {state.options.length === 1 ? "" : "s"} · each one is a
                    merge you could do
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-gold !px-4 !py-1.5 text-[13px]"
                  onClick={() => addOption()}
                >
                  + Add option
                </button>
              </div>

              <div className="mt-3 rounded-2xl border-[3px] border-dashed border-ink/30 bg-white/60 p-2.5">
                <span className="label opacity-60">
                  Quick add — picks an icon and a name; type POP, boosts and
                  cost from the game (the boosts complete each other with the
                  +50% rule)
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {PRESETS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => addOption(p)}
                      className="flex items-center gap-1.5 rounded-full border-[3px] border-ink bg-white px-2.5 py-1 text-[12px] font-black transition-transform hover:-translate-y-0.5"
                    >
                      <PixelIcon name={p.icon} size={18} />
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-4">
                {state.options.length === 0 ? (
                  <div className="rounded-2xl border-[3px] border-dashed border-ink/30 bg-white/60 p-6 text-center">
                    <PixelIcon name="tower" size={44} className="mx-auto" />
                    <p className="mt-2 text-[13px] font-bold opacity-70">
                      No options yet. Add the upgrades you are choosing
                      between, or load the example.
                    </p>
                  </div>
                ) : (
                  state.options.map((o, i) => (
                    <OptionCard
                      key={o.id}
                      option={o}
                      index={i}
                      result={singles[i] ?? null}
                      inBestPlan={bestIds.has(o.id)}
                      onChange={(next) => updateOption(o.id, next)}
                      onRemove={() => removeOption(o.id)}
                      onDuplicate={() => duplicateOption(o.id)}
                    />
                  ))
                )}
              </div>
            </div>

            <HowItWorks />
          </div>

          {/* right column */}
          <aside id="plan" className="lg:col-span-5">
            <div className="lg:sticky lg:top-5">
              <ResultsPanel
                city={state.city}
                singles={singles}
                comparison={comparison}
              />
            </div>
          </aside>
        </div>
      </main>

      {/* ------------------------------------------------- mobile summary */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t-[4px] border-ink bg-night2/95 px-4 py-2 backdrop-blur lg:hidden">
        <div>
          <div className="label text-cream/60">Best final POP</div>
          <div className="font-display text-[19px] text-gold">
            {best ? fmtPop(best.finalPop) : "—"}
            {best ? (
              <span className="ml-1 text-[12px] text-leaf">
                {fmtSigned(best.gain)}
              </span>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-gold !px-4 !py-1.5 text-[13px]"
          onClick={() =>
            document
              .getElementById("plan")
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        >
          See the winner →
        </button>
      </div>

      {/* -------------------------------------------------------- footer */}
      <footer className="border-t-[6px] border-ink bg-night2/70 pb-24 lg:pb-8">
        <div className="mx-auto max-w-[1400px] px-4 py-8 text-[12px] font-bold leading-relaxed text-cream/60">
          <p className="font-display text-[15px] text-gold">
            Cashopolis Upgrade Comparator — compare upgrades before spending coins
          </p>
          <p className="mt-2 max-w-[760px]">
            Not affiliated with, endorsed by or connected to Cashopolis. All
            figures come from the numbers you type in, so double-check them
            in game before you spend. Every combination is tried, so with up
            to 18 options the winner is exact — boosts are assumed to stack
            additively, one per distinct building level, and the Engagement
            boost (+25%) is never included in any result.
          </p>
          <p className="mt-2">
            Your POP now:{" "}
            <b className="text-cream">{fmt(now)}</b> · best
            final POP:{" "}
            <b className="text-cream">
              {best ? fmt(best.finalPop) : "—"}
            </b>
          </p>
        </div>
      </footer>
    </div>
  );
}
