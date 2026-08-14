import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import AppShell from "../components/AppShell";
import { useMeetings } from "../context/MeetingContext";

export default function MeetingEntryPage() {
  const { meetingCode } = useParams();
  const { getMeeting, getMyParticipant, loadMeeting } = useMeetings();
  const meeting = getMeeting(meetingCode);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    loadMeeting(meetingCode).catch(() => null).finally(() => setRequested(true));
  }, [loadMeeting, meetingCode]);

  if (!requested) return <div className="app-loading"><span /></div>;

  if (!meeting) {
    return (
      <AppShell backTo="/">
        <EmptyState
          title="모임을 찾을 수 없어요"
          description="참여 코드가 맞는지 다시 확인해 주세요."
          action={
            <button
              className="button button--primary"
              type="button"
              onClick={() => {
                window.location.href = "/";
              }}
            >
              메인으로 돌아가기
            </button>
          }
        />
      </AppShell>
    );
  }

  if (meeting.status === "CONFIRMED" || getMyParticipant(meetingCode)) {
    return <Navigate to={`/meetings/${meeting.code}/result`} replace />;
  }

  return <Navigate to={`/meetings/${meeting.code}/join`} replace />;
}
