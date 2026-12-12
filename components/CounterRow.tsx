import type { ReactNode } from "react";

export default function CounterRow({
  icon,
  label,
  value,
  tone,
  onAdd,
  disabled,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  tone: "sky" | "amber" | "emerald";
  onAdd: (amount: number) => void;
  disabled?: boolean;
  hint?: string;
}) {
  const tones = {
    sky: "bg-sky-50 text-sky-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  } as const;

  const buttons = {
    sky: "bg-sky-50 text-sky-700 hover:bg-sky-100",
    amber: "bg-amber-50 text-amber-700 hover:bg-amber-100",
    emerald: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
  } as const;

  return (
    <div className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
      <div className="flex items-center gap-3">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${tones[tone]}`}>
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
            {label}
          </p>
          <p className="text-2xl font-semibold tabular-nums leading-tight">
            {value.toLocaleString("en-US")}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {[1, 5].map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => onAdd(amount)}
            disabled={disabled}
            aria-label={`Add ${amount} ${label.toLowerCase()}`}
            className={`press h-12 rounded-2xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${buttons[tone]}`}
          >
            +{amount}
          </button>
        ))}
      </div>
      {hint ? <p className="mt-2 text-center text-[11px] text-stone-400">{hint}</p> : null}
    </div>
  );
}
