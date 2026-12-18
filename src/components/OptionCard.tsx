import { useState } from "react";
import { cn } from "@/utils/cn";
import { NumField } from "@/components/NumField";
import {
  ICON_LABELS,
  ICON_NAMES,
  PixelIcon,
  type IconName,
} from "@/components/PixelIcon";
import {
  fmt,
  fmtBoostDelta,
  fmtCoins,
  fmtPop,
  fmtSigned,
  type OptionResult,
  type UpgradeOption,
} from "@/lib/model";

interface Props {
  option: UpgradeOption;
  index: number;
  result: OptionResult | null;
  inBestPlan: boolean;
  onChange: (o: UpgradeOption) => void;
  onRemove: () => void;
  onDuplicate: () => void;
}

/** the game seems to give +50% of the previous boost on upgrade — unconfirmed */
const BOOST_AUTO_MULT = 1.5;
const round2 = (n: number) => Math.round(n * 100) / 100;

export function OptionCard({
  option,
  index,
  result,
  inBestPlan,
  onChange,
  onRemove,
  onDuplicate,
}: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);
  /** boosts typed by hand: their value must never be auto-overwritten */
  const [manualBoost, setManualBoost] = useState({ before: false, after: false });
  const set = (patch: Partial<UpgradeOption>) =>
    onChange({ ...option, ...patch });

  /**
   * Boost autofill: type ONE of the two boosts and the other completes itself
   * (after = before x 1.5, or before = after / 1.5). The completed field stays
   * editable — once the user types over it, it sticks and is never rewritten.
   */
  const changeBoost = (field: "before" | "after", v: number) => {
    const val = Math.max(0, v);
    const oldB = option.boostBefore;
    const oldA = option.boostAfter;
    if (field === "before") {
      const patch: Partial<UpgradeOption> = { boostBefore: val };
      const inSync = oldA === 0 || round2(oldA) === round2(oldB * BOOST_AUTO_MULT);
      if (!manualBoost.after && inSync) {
        patch.boostAfter = round2(val * BOOST_AUTO_MULT);
      }
      setManualBoost((m) => ({ ...m, before: true }));
      onChange({ ...option, ...patch });
    } else {
      const patch: Partial<UpgradeOption> = { boostAfter: val };
      const inSync = oldB === 0 || round2(oldB) === round2(oldA / BOOST_AUTO_MULT);
      if (!manualBoost.before && inSync) {
        patch.boostBefore = round2(val / BOOST_AUTO_MULT);
      }
      setManualBoost((m) => ({ ...m, after: true }));
      onChange({ ...option, ...patch });
    }
  };

  return (
    <div
      className={cn(
        "panel p-3 sm:p-4",
        inBestPlan && "outline outline-4 outline-leaf",
      )}
    >
      {/* header -------------------------------------------------- */}
      <div className="flex flex-wrap items-start gap-3">
        <div className="pixel-tile h-12 w-12 shrink-0">
          <PixelIcon name={option.icon} size={28} />
        </div>

        <div className="min-w-[140px] flex-1">
          <span className="label opacity-60">Upgrade option {index + 1}</span>
          <input
            className="text-input mt-0.5"
            value={option.name}
            placeholder="House L1 → L2"
            onChange={(e) => set({ name: e.target.value })}
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              className="btn btn-ghost !px-3 !py-1.5 text-[12px]"
              onClick={() => setPickerOpen((v) => !v)}
            >
              Icon
            </button>
            {pickerOpen ? (
              <>
                <button
                  type="button"
                  aria-label="close"
                  className="fixed inset-0 z-20 cursor-default"
                  onClick={() => setPickerOpen(false)}
                />
                <div className="panel absolute right-0 z-30 mt-2 grid w-[212px] grid-cols-4 gap-2 p-3">
                  {ICON_NAMES.map((n) => (
                    <button
                      key={n}
                      type="button"
                      title={ICON_LABELS[n]}
                      className={cn(
                        "pixel-tile h-11 w-11 transition-transform hover:-translate-y-0.5",
                        option.icon === n && "ring-4 ring-grape",
                      )}
                      onClick={() => {
                        set({ icon: n as IconName });
                        setPickerOpen(false);
                      }}
                    >
                      <PixelIcon name={n} size={26} />
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <button
            type="button"
            className="btn btn-ghost !px-3 !py-1.5 text-[12px]"
            onClick={onDuplicate}
            title="Duplicate this option"
          >
            ⧉
          </button>
          <button
            type="button"
            className="btn btn-ghost !px-3 !py-1.5 text-[12px]"
            onClick={onRemove}
            title="Remove this option"
          >
            ✕
          </button>
        </div>
      </div>

      {/* inputs --------------------------------------------------- */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <NumField
          label="POP of ONE building"
          value={option.popEach}
          onChange={(v) => set({ popEach: Math.max(0, v) })}
          min={0}
          title="POP of a single building before the merge, as shown in game"
        />
        <NumField
          label="Identical buildings owned"
          value={option.owned}
          onChange={(v) => set({ owned: Math.max(0, Math.floor(v)) })}
          min={0}
          step={1}
          title="How many identical buildings of this level you own. This count is used to calculate the boost (need 2+ to merge)."
        />
        <NumField
          label="Cost"
          suffix="🪙"
          value={option.cost}
          onChange={(v) => set({ cost: Math.max(0, v) })}
          min={0}
          title="Upgrade Coins this merge costs in game"
        />
        <NumField
          label="Boost before %"
          suffix="%"
          value={option.boostBefore}
          onChange={(v) => changeBoost("before", v)}
          min={0}
          step={0.05}
          title="Boost % of the level you merge FROM, as shown in game. Type either boost and the other is filled with the +50% rule."
        />
        <NumField
          label="Boost after %"
          suffix="%"
          value={option.boostAfter}
          onChange={(v) => changeBoost("after", v)}
          min={0}
          step={0.05}
          title="Boost % of the level you GET, as shown in game. Auto-filled as +50% of the other boost, but always editable."
        />
        <label
          className="flex cursor-pointer items-end gap-2 rounded-2xl border-[3px] border-ink/15 bg-white p-2"
          title="Tick this if you already own at least one building of the upgraded level"
        >
          <input
            type="checkbox"
            className="mb-1 h-5 w-5 shrink-0 accent-[#2B1B4D]"
            checked={option.alreadyOwned}
            onChange={(e) => set({ alreadyOwned: e.target.checked })}
          />
          <span className="text-[11.5px] font-bold leading-snug opacity-75">
            Upgraded level already owned
          </span>
        </label>
      </div>

      <p className="mt-2 text-[11px] font-bold leading-snug opacity-60">
        The two boosts complete each other: type one and the other is suggested
        with the +50% rule the game seems to use (before × 1.5). The suggestion
        is always editable — type over it if the game shows a different value,
        and your number sticks.
      </p>

      {/* preview -------------------------------------------------- */}
      {result && result.valid && option.popEach > 0 ? (
        <div className="mt-3 rounded-2xl border-[3px] border-dashed border-ink/30 bg-white/60 p-2.5">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-black">
            <span className="chip bg-cream2">
              2 × {fmt(option.popEach)} POP
            </span>
            <span className="opacity-60">→</span>
            <span className="chip bg-gold">
              1 × {fmt(result.merged)} POP
            </span>
            <span
              className={cn(
                "chip",
                result.dBoost > 0 && "bg-leaf",
                result.dBoost < 0 && "bg-berry text-cream",
                result.dBoost === 0 && "bg-cream2",
              )}
            >
              boost {fmtBoostDelta(result.dBoost)}
            </span>
            {inBestPlan ? (
              <span className="chip bg-leaf">★ IN BEST PLAN</span>
            ) : null}
          </div>
          <p className="mt-1.5 text-[12.5px] font-bold leading-snug">
            Alone: city goes to <b>{fmtPop(result.finalPop)} POP</b> (
            <b
              className={cn(
                result.gain >= 0 ? "text-leaf2" : "text-berry",
              )}
            >
              {fmtSigned(result.gain)}
            </b>
            ) for <b>{fmtCoins(option.cost)} 🪙</b>
            {result.perCoin === Infinity
              ? " — free"
              : ` — ${result.perCoin.toFixed(2)} POP/coin`}
            {!result.affordable ? (
              <span className="text-berry">
                {" "}
                · needs {fmtCoins(result.missing)} more 🪙
              </span>
            ) : null}
          </p>
        </div>
      ) : (
        <p className="mt-3 rounded-2xl border-[3px] border-dashed border-ink/30 bg-white/60 p-2.5 text-[12.5px] font-bold opacity-55">
          {option.owned < 2
            ? "You need at least 2 identical buildings to merge."
            : "Type the POP of one building — and its boosts and cost, as the game shows them — to see what this upgrade gives."}
        </p>
      )}
    </div>
  );
}
