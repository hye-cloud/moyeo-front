import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <AppShell backTo="/">
      <EmptyState
        title="페이지를 찾을 수 없어요"
        description="주소가 바뀌었거나 존재하지 않는 페이지예요."
        action={
          <button
            className="button button--primary"
            type="button"
            onClick={() => navigate("/")}
          >
            메인으로 돌아가기
          </button>
        }
      />
    </AppShell>
  );
}
