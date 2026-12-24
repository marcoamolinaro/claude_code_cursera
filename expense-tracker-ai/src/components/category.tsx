import {
  Bus,
  CircleEllipsis,
  Clapperboard,
  ReceiptText,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/lib/types";

/** Colors belong to the category, never to its rank, so they stay put when data changes. */
export const CATEGORY_STYLE: Record<Category, { color: string; Icon: LucideIcon }> = {
  Food: { color: "#257de0", Icon: Utensils },
  Transportation: { color: "#f47230", Icon: Bus },
  Entertainment: { color: "#00b894", Icon: Clapperboard },
  Shopping: { color: "#f2a600", Icon: ShoppingBag },
  Bills: { color: "#ee7fac", Icon: ReceiptText },
  Other: { color: "#87958f", Icon: CircleEllipsis },
};

export function CategoryIcon({ category }: { category: Category }) {
  const { color, Icon } = CATEGORY_STYLE[category];
  return (
    <span
      aria-hidden
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
      style={{
        backgroundColor: `color-mix(in srgb, ${color} 16%, white)`,
        color: `color-mix(in srgb, ${color} 60%, black)`,
      }}
    >
      <Icon size={18} />
    </span>
  );
}
