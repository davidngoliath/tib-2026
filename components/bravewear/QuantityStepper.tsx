import type { BraveWearCopy } from "@/content/copy";
import { MAX_QUANTITY } from "@/lib/shopify/types";

export function QuantityStepper({
  t,
  quantity,
  onChange,
  small = false,
}: {
  t: BraveWearCopy;
  quantity: number;
  onChange: (quantity: number) => void;
  small?: boolean;
}) {
  const button = `flex h-full items-center justify-center font-bold disabled:opacity-30 ${
    small ? "w-8" : "w-11 text-lg"
  }`;
  return (
    <div
      role="group"
      aria-label={t.quantity}
      className={`flex items-center justify-between rounded-[10px] border border-ink bg-paper ${
        small ? "h-8 w-24 text-xs" : "h-11 w-[140px]"
      }`}
    >
      <button
        type="button"
        aria-label={t.decrease}
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        className={button}
      >
        −
      </button>
      <span aria-live="polite" className="font-bold">
        {quantity}
      </span>
      <button
        type="button"
        aria-label={t.increase}
        disabled={quantity >= MAX_QUANTITY}
        onClick={() => onChange(quantity + 1)}
        className={button}
      >
        +
      </button>
    </div>
  );
}
