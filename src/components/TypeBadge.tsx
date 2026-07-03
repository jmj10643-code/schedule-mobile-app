import { TYPE_META } from "@/lib/constants";
import type { EventType } from "@/lib/types";

export default function TypeBadge({ type }: { type: EventType }) {
  const m = TYPE_META[type];
  return (
    <span
      style={{
        fontSize: 11,
        color: m.color,
        background: m.bg,
        padding: "2px 9px",
        borderRadius: 20,
        fontWeight: 800,
      }}
    >
      {m.label}
    </span>
  );
}
