export function HowItWorks() {
  return (
    <div className="panel p-4 sm:p-5">
      <h2 className="panel-head text-[20px]">How the maths works</h2>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border-[3px] border-ink/15 bg-white p-3">
          <h3 className="font-display text-[15px]">1 · The merge</h3>
          <p className="mt-1 text-[12.5px] font-bold leading-snug opacity-75">
            Two identical buildings become one building worth{" "}
            <b>2.5× the POP of one of them</b> — the pair is replaced entirely
            by the new building. The net base gain is 0.5× one building.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] font-black">
            <span className="chip bg-cream2">2 × 1,000 POP</span>
            <span className="opacity-60">→</span>
            <span className="chip bg-gold">1 × 2,500 POP</span>
          </div>
        </div>

        <div className="rounded-2xl border-[3px] border-ink/15 bg-white p-3">
          <h3 className="font-display text-[15px]">2 · The boost</h3>
          <p className="mt-1 text-[12.5px] font-bold leading-snug opacity-75">
            Identical buildings grant their boost <b>only once</b>. With 3+
            owned, the old level stays and the new one is added — the boost
            applies <b>twice</b>. With exactly 2, the old boost is{" "}
            <b>replaced</b> by the new one. How big each boost is has no
            guaranteed formula: the app suggests +50% of the other boost and
            both fields stay editable.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] font-black">
            <span className="chip bg-cream2">3 × L1 (+1% once)</span>
            <span className="opacity-60">→</span>
            <span className="chip bg-gold">L2 (+1.2%) + L1 (+1%)</span>
          </div>
        </div>

        <div className="rounded-2xl border-[3px] border-ink/15 bg-white p-3">
          <h3 className="font-display text-[15px]">3 · Final POP</h3>
          <p className="mt-1 text-[12.5px] font-bold leading-snug opacity-75">
            Final POP = (Population + base gained) × (1 + City Bonus + boost
            gained). Because the bonus multiplies the <b>whole</b> city, the
            bigger your POP the more each extra boost point beats raw building
            POP.
          </p>
          <div className="mt-2 rounded-xl bg-cream2 p-2 text-[12px] font-black">
            (Population + Δbase) × (1 + bonus% + Δbonus%)
          </div>
          <p className="mt-1.5 text-[11px] font-bold leading-snug opacity-60">
            The game adds Engagement (+25% from activity) on top when it is
            active — it is never counted here.
          </p>
        </div>

        <div className="rounded-2xl border-[3px] border-ink/15 bg-white p-3">
          <h3 className="font-display text-[15px]">4 · How the winner is picked</h3>
          <p className="mt-1 text-[12.5px] font-bold leading-snug opacity-75">
            The comparator tries <b>every affordable combination</b> — including
            <b> one upgrade versus two</b> — and keeps the one with the highest
            final POP inside your Upgrade Coin budget. Each option uses its
            owned building count to calculate the correct boost. For example,
            with 50 coins it compares one 50-coin upgrade with two 25-coin
            upgrades. Each option counts once and should target a different
            building level.
          </p>
        </div>
      </div>
    </div>
  );
}
