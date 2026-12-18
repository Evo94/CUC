import { NumField } from "@/components/NumField";
import { currentPop, fmt, fmtPop, type CityInputs } from "@/lib/model";

interface Props {
  city: CityInputs;
  onChange: (c: CityInputs) => void;
  onDemo: () => void;
  onReset: () => void;
}

export function SetupPanel({ city, onChange, onDemo, onReset }: Props) {
  const set = (patch: Partial<CityInputs>) => onChange({ ...city, ...patch });
  const mult = (1 + Math.max(0, city.cityBonus) / 100)
    .toFixed(4)
    .replace(/0+$/, "")
    .replace(/\.$/, "");

  return (
    <div className="panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="panel-head text-[20px]">Your city right now</h2>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-blue !px-3 !py-1 text-[12px]"
            onClick={onDemo}
          >
            Example
          </button>
          <button
            type="button"
            className="btn btn-ghost !px-3 !py-1 text-[12px]"
            onClick={onReset}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <NumField
          label="Population (base)"
          value={city.basePop}
          onChange={(v) => set({ basePop: Math.max(0, v) })}
          min={0}
          step={100}
          title="The big 'Population' number in the game popup — before bonuses (example: 40.047)"
        />
        <NumField
          label="City Bonus %"
          suffix="%"
          value={city.cityBonus}
          onChange={(v) => set({ cityBonus: Math.max(0, v) })}
          min={0}
          step={0.05}
          title="The '+X% from buildings' number in the popup (example: 36.35). Engagement is not part of it."
        />
        <NumField
          label="Upgrade Coins"
          suffix="🪙"
          value={city.budget}
          onChange={(v) => set({ budget: Math.max(0, v) })}
          min={0}
          step={500}
          title="Upgrade Coins you can spend on these upgrades"
        />
      </div>

      {/* game-style formula strip */}
      <div className="mt-3 rounded-2xl border-[3px] border-ink bg-gold/85 p-2.5">
        <div className="font-display text-[15px] leading-snug">
          {fmt(city.basePop)} × {mult} ={" "}
          <span className="text-[19px]">{fmtPop(currentPop(city))}</span>{" "}
          <span className="text-[12px] opacity-70">POP</span>
        </div>
        <p className="mt-1 text-[11.5px] font-bold leading-snug opacity-80">
          Your POP = Population × (1 + City Bonus). The Engagement boost (+25%
          from activity) is <b>never counted</b> here — it is not always
          active.
        </p>
      </div>

      <p className="mt-3 text-[11px] font-bold leading-snug opacity-60">
        Automatic saving in this browser: your entries are kept when you return
        on the same device. They are not synced to another browser or device.
      </p>
    </div>
  );
}
