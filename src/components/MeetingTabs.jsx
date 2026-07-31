import { useLocation, useNavigate, useParams } from "react-router-dom";

export default function MeetingTabs({ disabled = false }) {
  const { meetingCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isResult = location.pathname.endsWith("/result");

  return (
    <div className="meeting-tabs" role="tablist" aria-label="모임 화면">
      <button
        type="button"
        role="tab"
        aria-selected={!isResult}
        className={!isResult ? "is-active" : ""}
        disabled={disabled}
        onClick={() => navigate(`/meetings/${meetingCode}/join`)}
      >
        날짜 지정하기
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={isResult}
        className={isResult ? "is-active" : ""}
        onClick={() => navigate(`/meetings/${meetingCode}/result`)}
      >
        결과 보기
      </button>
    </div>
  );
}
