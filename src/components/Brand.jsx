export default function Brand({ compact = false }) {
  return (
    <div className={`brand ${compact ? "brand--compact" : ""}`}>
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" role="presentation">
          <path className="brand__calendar" d="M9.5 10.5h21a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4h-21a4 4 0 0 1-4-4v-17a4 4 0 0 1 4-4Z" />
          <path className="brand__calendar-line" d="M7 17h26M13 6.5v6M27 6.5v6" />
          <path className="brand__check-tile" d="M14 20h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z" />
          <path className="brand__check" d="m15 27 3.2 3.2 7-7.2" />
        </svg>
      </span>
      <span className="brand__name">모여</span>
    </div>
  );
}
