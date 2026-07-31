import { ChevronLeft, MoreHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Brand from "./Brand";

export default function AppShell({
  children,
  title,
  subtitle,
  backTo,
  action,
  wide = false,
}) {
  const navigate = useNavigate();

  return (
    <main className={`app-shell ${wide ? "app-shell--wide" : ""}`}>
      <header className="app-header">
        <button
          className="icon-button"
          type="button"
          aria-label="이전 화면"
          onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
        >
          <ChevronLeft size={21} />
        </button>

        <Brand compact />

        {action ?? (
          <button className="icon-button icon-button--muted" type="button" aria-label="더보기">
            <MoreHorizontal size={20} />
          </button>
        )}
      </header>

      {(title || subtitle) && (
        <section className="page-heading">
          {subtitle && <p>{subtitle}</p>}
          {title && <h1>{title}</h1>}
        </section>
      )}

      {children}
    </main>
  );
}
