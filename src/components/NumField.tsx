import { cn } from "@/utils/cn";

interface Props {
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  className?: string;
  compact?: boolean;
  title?: string;
  /** hide the caption on desktop, where a table header already names the column */
  captionOnMobileOnly?: boolean;
}

export function NumField({
  label,
  value,
  onChange,
  suffix,
  step = 1,
  min = 0,
  max,
  className,
  compact,
  title,
  captionOnMobileOnly,
}: Props) {
  return (
    <label className={cn("block", className)} title={title}>
      <span
        className={cn(
          "label block mb-1 opacity-70",
          captionOnMobileOnly && "sm:hidden",
        )}
      >
        {label}
      </span>
      <div className="relative">
        <input
          type="number"
          inputMode="decimal"
          className={cn("num", compact && "!py-1 !text-[13px]", suffix && "pr-9")}
          value={Number.isFinite(value) ? value : 0}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const n = Number(e.target.value);
            onChange(Number.isFinite(n) ? n : 0);
          }}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-black opacity-60">
            {suffix}
          </span>
        ) : null}
      </div>
    </label>
  );
}
