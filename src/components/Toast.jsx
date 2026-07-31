import { Check } from "lucide-react";
import { useMeetings } from "../context/MeetingContext";

export default function Toast() {
  const { toast } = useMeetings();
  if (!toast) return null;

  return (
    <div className="toast" role="status">
      <Check size={16} />
      {toast}
    </div>
  );
}
