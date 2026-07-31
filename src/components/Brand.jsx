import { CalendarHeart } from "lucide-react";

export default function Brand({ compact = false }) {
  return (
    <div className={`brand ${compact ? "brand--compact" : ""}`}>
      <span className="brand__mark" aria-hidden="true">
        <CalendarHeart size={compact ? 19 : 23} strokeWidth={2.4} />
      </span>
      <span className="brand__name">모여</span>
    </div>
  );
}
