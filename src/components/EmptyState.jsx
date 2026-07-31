import { CalendarX2 } from "lucide-react";

export default function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <span>
        <CalendarX2 size={25} />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}
