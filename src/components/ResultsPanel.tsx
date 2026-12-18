import { cn } from "@/utils/cn";
import { PixelIcon } from "@/components/PixelIcon";
import {
  currentPop,
  fmt,
  fmtCoins,
  fmtPct,
  fmtPop,
  fmtSigned,
  type CityInputs,
  type ComboResult,
  type Comparison,
  type OptionResult,
} from "@/lib/model";

interface Props {
  city: CityInputs;
  singles: OptionResult[];
  comparison: Comparison;
}

function Bar({
  label,
  value,
  max,
  color,
  note,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  note?: string;
}) {
  const pct = max > 0 ? Math.max(4, (value / max) * 100) : 4;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-[12px] font-black">
        <span>{label}</span>
        <span>{fmtPop(value)}</span>
      </div>
      <div className="mt-1 h-5 overflow-hidden rounded-full border-[3px] border-ink bg-white">
        <div
          className="h-full rounded-r-full"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      {note ? (
        <div className="mt-0.5 text-[11px] font-bold opacity-55">{note}</div>
      ) : null}
    </div>
  );
}

function ComboLine({ combo }: { combo: ComboResult }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {combo.options.map((o, i) => (
        <span key={o.id} className="flex items-center gap-1.5">
          {i > 0 ? <span className="font-black opacity-50">+</span> : null}
          <span className="chip bg-cream2 !text-[11px]">
            <PixelIcon name={o.icon} size={16} />
            <span>{o.name || "Unnamed"}</span>
            <span className="text-[10px] opacity-60">· {o.owned} owned</span>
          </span>
        </span>
      ))}
    </div>
  );
}

interface ComparisonCardProps {
  label: string;
  combo: ComboResult | null;
  budget: number;
  color: string;
  empty: string;
}

function ComparisonCard({
  label,
  combo,
  budget,
  color,
  empty,
}: ComparisonCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border-[3px] border-ink p-3",
        color,
      )}
    >
      <div className="label opacity-70">{label}</div>
      {combo ? (
        <>
          <div className="mt-1 font-display text-[24px] leading-tight">
            {fmtPop(combo.finalPop)} POP
          </div>
          <div className="mt-0.5 text-[12px] font-black">
            {fmtSigned(combo.gain)} · {fmtCoins(combo.totalCost)} 🪙
          </div>
          <div className="mt-2">
            <ComboLine combo={combo} />
          </div>
          <div className="mt-1 text-[11px] font-bold opacity-65">
            {fmtCoins(budget - combo.totalCost)} 🪙 left
          </div>
        </>
      ) : (
        <p className="mt-2 text-[12px] font-bold opacity-60">{empty}</p>
      )}
    </div>
  );
}

export function ResultsPanel({ city, singles, comparison }: Props) {
  const { best, bestSingle, bestPair, top, saveFor } = comparison;
  const validSingles = singles.filter((s) => s.valid);
  const bestIds = new Set(best?.options.map((o) => o.id) ?? []);
  const now = currentPop(city);

  const maxBar = Math.max(
    now,
    bestSingle?.finalPop ?? 0,
    bestPair?.finalPop ?? 0,
    best?.finalPop ?? 0,
    1,
  );

  const ranked = [...validSingles].sort((a, b) => b.finalPop - a.finalPop);

  if (now <= 0) {
    return (
      <div className="panel p-4">
        <h2 className="panel-head text-[20px]">Best option</h2>
        <p className="mt-2 rounded-2xl bg-white/70 p-3 text-[13px] font-bold opacity-70">
          Enter your city's Population and City Bonus on the left and the
          comparator will rank every upgrade by the final POP it gives you.
        </p>
      </div>
    );
  }

  if (!validSingles.length) {
    return (
      <div className="panel p-4">
        <h2 className="panel-head text-[20px]">Best option</h2>
        <p className="mt-2 rounded-2xl bg-white/70 p-3 text-[13px] font-bold opacity-70">
          Add at least one upgrade option with 2+ identical buildings owned and
          the comparator will tell you what to spend your Upgrade Coins on.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* winner --------------------------------------------------- */}
      <div className="panel p-4">
        <h2 className="panel-head text-[20px]">Best option</h2>
        <p className="mt-1 text-[11px] font-bold opacity-60">
          Population × (1 + City Bonus) — Engagement (+25%) excluded.
        </p>
        {!best ? (
          <p className="mt-2 rounded-2xl bg-white/70 p-3 text-[13px] font-bold opacity-70">
            Nothing fits your {fmtCoins(city.budget)} 🪙 budget. Check the
            “worth saving for” box below, or add cheaper upgrades.
          </p>
        ) : (
          <>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl border-[3px] border-ink bg-white p-2">
                <div className="label opacity-70">Now</div>
                <div className="font-display text-[20px] leading-tight sm:text-[24px]">
                  {fmtPop(now)}
                </div>
              </div>
              <div className="rounded-2xl border-[3px] border-ink bg-gold p-2">
                <div className="label opacity-70">Final POP</div>
                <div className="font-display text-[20px] leading-tight sm:text-[24px]">
                  {fmtPop(best.finalPop)}
                </div>
                <div className="text-[11px] font-black opacity-65">
                  {fmtPct(best.gainPct)}
                </div>
              </div>
              <div className="rounded-2xl border-[3px] border-ink bg-leaf p-2">
                <div className="label opacity-70">Gain</div>
                <div className="font-display text-[20px] leading-tight sm:text-[24px]">
                  {fmtSigned(best.gain)}
                </div>
                <div className="text-[11px] font-black opacity-65">
                  {fmtCoins(best.totalCost)} 🪙 spent
                </div>
              </div>
            </div>

            <p className="mt-2 rounded-2xl bg-white/70 p-2.5 text-[12.5px] font-bold leading-snug">
              {best.options.length === 1 ? (
                <>
                  Do <b>{best.options[0].name || "this upgrade"}</b> for{" "}
                  <b>{fmtCoins(best.totalCost)} 🪙</b> and the city goes from{" "}
                  <b>{fmtPop(now)}</b> to{" "}
                  <b className="text-leaf2">{fmtPop(best.finalPop)} POP</b>.
                </>
              ) : (
                <>
                  Combine <b>{best.options.length} upgrades</b> for{" "}
                  <b>{fmtCoins(best.totalCost)} 🪙</b> and the city goes from{" "}
                  <b>{fmtPop(now)}</b> to{" "}
                  <b className="text-leaf2">{fmtPop(best.finalPop)} POP</b> (
                  {fmtSigned(best.gain)}).
                </>
              )}{" "}
              <span className="opacity-60">
                {fmtCoins(city.budget - best.totalCost)} 🪙 left.
              </span>
            </p>

            <div className="mt-2">
              <ComboLine combo={best} />
            </div>
          </>
        )}
      </div>

      {/* two upgrades vs one --------------------------------------- */}
      <div className="panel p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="panel-head text-[17px]">Two upgrades vs one</h3>
            <p className="mt-1 max-w-[420px] text-[11.5px] font-bold leading-snug opacity-60">
              Compare the best affordable single upgrade with the best pair.
              Owned building counts and boost values are included in every
              result.
            </p>
          </div>
          <span className="chip bg-cream2 !text-[11px]">
            {fmtCoins(city.budget)} 🪙 budget
          </span>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <ComparisonCard
            label="One upgrade"
            combo={bestSingle}
            budget={city.budget}
            color="bg-sky2"
            empty="No single upgrade fits this budget."
          />
          <ComparisonCard
            label="Two upgrades"
            combo={bestPair}
            budget={city.budget}
            color="bg-grape2"
            empty="No pair fits this budget."
          />
        </div>

        {bestSingle && bestPair ? (
          <p className="mt-3 rounded-2xl bg-white/70 p-2.5 text-[12.5px] font-bold leading-snug">
            {bestPair.finalPop > bestSingle.finalPop ? (
              <>
                Two upgrades win by{" "}
                <b className="text-leaf2">
                  {fmtPop(bestPair.finalPop - bestSingle.finalPop)} POP
                </b>
                . The pair is the better use of your coins.
              </>
            ) : bestSingle.finalPop > bestPair.finalPop ? (
              <>
                One upgrade wins by{" "}
                <b className="text-leaf2">
                  {fmtPop(bestSingle.finalPop - bestPair.finalPop)} POP
                </b>
                . Spending the coins on one upgrade gives the higher final POP.
              </>
            ) : bestPair.totalCost < bestSingle.totalCost ? (
              <>
                Both reach the same POP, but the pair costs{" "}
                <b>{fmtCoins(bestSingle.totalCost - bestPair.totalCost)} 🪙</b>{" "}
                less.
              </>
            ) : bestSingle.totalCost < bestPair.totalCost ? (
              <>
                Both reach the same POP, but the single upgrade costs{" "}
                <b>{fmtCoins(bestPair.totalCost - bestSingle.totalCost)} 🪙</b>{" "}
                less.
              </>
            ) : (
              <>Both options reach the same POP and cost the same.</>
            )}
          </p>
        ) : (
          <p className="mt-3 rounded-2xl bg-white/70 p-2.5 text-[12px] font-bold opacity-65">
            {bestSingle || bestPair
              ? "Only one type of plan fits your budget. Add coins to compare both."
              : "No upgrade combination fits your budget yet."}
          </p>
        )}

        {best && (
          <div className="mt-3 space-y-2.5">
            <Bar label="Do nothing" value={now} max={maxBar} color="#F6E7C1" />
            {bestSingle && (
              <Bar
                label={`Best single: ${bestSingle.options[0].name || "upgrade"}`}
                value={bestSingle.finalPop}
                max={maxBar}
                color="#9FD8F5"
                note={`${fmtCoins(bestSingle.totalCost)} 🪙 · ${fmtSigned(bestSingle.gain)} POP`}
              />
            )}
            {bestPair && (
              <Bar
                label="Best pair of upgrades"
                value={bestPair.finalPop}
                max={maxBar}
                color="#B98CFF"
                note={`${fmtCoins(bestPair.totalCost)} 🪙 · ${fmtSigned(bestPair.gain)} POP · ${bestPair.options.map((o) => o.name || "upgrade").join(" + ")}`}
              />
            )}
            <Bar
              label={`Best overall (${best.options.length} upgrade${best.options.length === 1 ? "" : "s"})`}
              value={best.finalPop}
              max={maxBar}
              color="#FFC83D"
              note={`${fmtCoins(best.totalCost)} 🪙 · ${fmtSigned(best.gain)} POP`}
            />
          </div>
        )}
      </div>

      {/* every option, standalone ---------------------------------- */}
      <div className="panel p-4">
        <h3 className="panel-head text-[17px]">Every option, final result</h3>
        <p className="mt-1 text-[11.5px] font-bold opacity-60">
          Final city POP if you do only that upgrade (engagement excluded).
        </p>
        <div className="mt-3 overflow-hidden rounded-2xl border-[3px] border-ink">
          <div className="hidden grid-cols-[1fr_76px_84px_76px] gap-2 bg-cream2 px-3 py-2 sm:grid">
            {["Upgrade", "Cost", "Final POP", "Gain"].map((h) => (
              <span key={h} className="label opacity-70">
                {h}
              </span>
            ))}
          </div>
          {ranked.map((s, i) => (
            <div
              key={s.option.id}
              className={cn(
                "grid grid-cols-2 gap-x-2 gap-y-1 border-t-[3px] border-ink/15 bg-white px-3 py-2 sm:grid-cols-[1fr_76px_84px_76px] sm:items-center",
                !s.affordable && "opacity-60",
                bestIds.has(s.option.id) && "bg-gold/25",
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <PixelIcon name={s.option.icon} size={20} />
                <span className="truncate font-display text-[13px]">
                  {i === 0 ? "👑 " : ""}
                  {s.option.name || "Unnamed"}
                  {bestIds.has(s.option.id) ? " ★" : ""}
                </span>
              </div>
              <div className="text-[12px] font-black">
                {fmtCoins(s.option.cost)} 🪙
                {!s.affordable ? (
                  <span className="block text-[10px] text-berry">
                    +{fmtCoins(s.missing)} needed
                  </span>
                ) : null}
              </div>
              <div className="text-[12px] font-black">
                {fmtPop(s.finalPop)}
                <span className="block text-[10px] opacity-60">
                  {s.perCoin === Infinity
                    ? "free"
                    : `${s.perCoin.toFixed(2)} POP/coin`}
                </span>
              </div>
              <div
                className={cn(
                  "text-[12px] font-black",
                  s.gain >= 0 ? "text-leaf2" : "text-berry",
                )}
              >
                {fmtSigned(s.gain)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* top combinations ------------------------------------------ */}
      {top.length > 1 && (
        <div className="panel p-4">
          <h3 className="panel-head text-[17px]">Top combinations</h3>
          <ol className="mt-3 space-y-2">
            {top.map((c, i) => (
              <li
                key={i}
                className={cn(
                  "rounded-2xl border-[3px] p-2.5",
                  i === 0
                    ? "border-ink bg-gold"
                    : "border-ink/15 bg-white",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-[14px]">
                      #{i + 1} · {fmtPop(c.finalPop)} POP{" "}
                      <span className="text-leaf2">
                        ({fmtSigned(c.gain)})
                      </span>
                    </div>
                    <div className="mt-1">
                      <ComboLine combo={c} />
                    </div>
                  </div>
                  <div className="shrink-0 text-right text-[11px] font-black opacity-70">
                    {fmtCoins(c.totalCost)} 🪙
                    <span className="block">
                      {c.perCoin === Infinity
                        ? "free"
                        : `${c.perCoin.toFixed(2)} POP/coin`}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* worth saving for ------------------------------------------ */}
      {saveFor && (
        <div className="panel-dark p-4">
          <h3 className="panel-head text-[16px] text-gold">
            Worth saving for?
          </h3>
          <p className="mt-2 text-[12.5px] font-bold leading-snug text-cream/90">
            The best thing beyond your budget costs{" "}
            <b className="text-gold">{fmtCoins(saveFor.totalCost)} 🪙</b>{" "}
            (you need {fmtCoins(saveFor.totalCost - city.budget)} more) and
            lands at <b className="text-gold">{fmtPop(saveFor.finalPop)} POP</b>{" "}
            ({fmtSigned(saveFor.gain)}):
          </p>
          <div className="mt-2">
            <ComboLine combo={saveFor} />
          </div>
          {best && (
            <p className="mt-2 text-[12px] font-bold text-cream/70">
              That is {fmt(Math.abs(saveFor.finalPop - best.finalPop))} POP{" "}
              {saveFor.finalPop >= best.finalPop ? "more" : "less"} than the
              best option you can afford today.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
