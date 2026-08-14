import {
  ArrowRight,
  Check,
  Clipboard,
  KeyRound,
  Link2,
} from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { useMeetings } from "../context/MeetingContext";

export default function MeetingCreatedPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useMeetings();
  const meeting = location.state?.meeting;

  if (!meeting) return <Navigate to="/meetings/new" replace />;

  const meetingLink =
    typeof window === "undefined"
      ? `/meetings/${meeting.code}`
      : `${window.location.origin}/meetings/${meeting.code}`;

  const copy = async (value, message) => {
    await navigator.clipboard.writeText(value);
    showToast(message);
  };

  return (
    <AppShell backTo="/">
      <section className="created-page">
        <span className="success-mark">
          <Check size={30} strokeWidth={2.5} />
        </span>
        <p className="created-page__eyebrow">모임 생성 완료</p>
        <h1>친구들을 초대해 볼까요?</h1>
        <p>아래 링크나 참여 코드를 공유하면 바로 날짜를 받을 수 있어요.</p>

        <div className="created-meeting-summary">
          <strong>{meeting.name}</strong>
          <span>
            {meeting.candidateDates?.[0]} ~ {meeting.candidateDates?.at(-1)}
          </span>
        </div>

        <div className="share-card">
          <div className="share-card__heading">
            <Link2 size={18} />
            <span>참여 링크</span>
          </div>
          <div className="copy-field">
            <span>{meetingLink}</span>
            <button
              type="button"
              aria-label="참여 링크 복사"
              onClick={() => copy(meetingLink, "참여 링크를 복사했어요.")}
            >
              <Clipboard size={17} />
            </button>
          </div>

          <div className="share-card__heading share-card__heading--code">
            <KeyRound size={18} />
            <span>참여 코드</span>
          </div>
          <div className="meeting-code">
            <strong>{meeting.code}</strong>
            <button
              type="button"
              onClick={() => copy(meeting.code, "참여 코드를 복사했어요.")}
            >
              코드 복사
            </button>
          </div>
        </div>

        <button
          className="button button--primary submit-button"
          type="button"
          onClick={() => navigate(`/meetings/${meeting.code}/join`)}
        >
          참여 화면으로 이동
          <ArrowRight size={18} />
        </button>
        <button
          className="text-button"
          type="button"
          onClick={() => navigate(`/meetings/${meeting.code}/result`)}
        >
          결과 화면 먼저 보기
        </button>
      </section>
    </AppShell>
  );
}
