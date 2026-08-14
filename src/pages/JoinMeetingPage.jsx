import { CalendarCheck2, Check, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import CalendarGrid from "../components/CalendarGrid";
import EmptyState from "../components/EmptyState";
import MeetingTabs from "../components/MeetingTabs";
import { useMeetings } from "../context/MeetingContext";
import { formatDate, formatDateRange, parseDateKey } from "../utils/date";

/**
 * 날짜 값을 비교 가능한 YYYY-MM-DD 문자열로 통일한다.
 *
 * CalendarGrid가 "2026-08-01" 문자열을 넘겨도 되고,
 * Date 객체를 넘겨도 동일하게 처리된다.
 */
function toDateKey(value) {
  if (typeof value === "string") {
    return value.slice(0, 10);
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  return "";
}

export default function JoinMeetingPage() {
  const { meetingCode } = useParams();
  const navigate = useNavigate();

  const {
    getMeeting,
    getMyParticipant,
    joinMeeting,
    updateMyDates,
    showToast,
    loadMeeting,
  } = useMeetings();

  const meeting = getMeeting(meetingCode);
  const myParticipant = getMyParticipant(meetingCode);

  const [name, setName] = useState(myParticipant?.name ?? "");
  const [selectedDates, setSelectedDates] = useState(() =>
    (myParticipant?.dates ?? []).map(toDateKey).filter(Boolean),
  );
  const [month, setMonth] = useState(() =>
    meeting ? parseDateKey(meeting.startDate) : new Date(),
  );
  const [error, setError] = useState("");
  const [requested, setRequested] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadMeeting(meetingCode)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setRequested(true));
  }, [loadMeeting, meetingCode]);

  /*
   * Context 데이터가 첫 렌더링 이후 준비되는 경우에도
   * 기존 참여 정보와 시작 월을 화면에 반영한다.
   */
  useEffect(() => {
    if (!myParticipant) {
      return;
    }

    setName(myParticipant.name ?? "");
    setSelectedDates(
      (myParticipant.dates ?? []).map(toDateKey).filter(Boolean),
    );
  }, [myParticipant]);

  useEffect(() => {
    if (!meeting) {
      return;
    }

    setMonth(parseDateKey(meeting.startDate));
  }, [meeting]);

  if (!requested) return <div className="app-loading"><span /></div>;

  if (!meeting) {
    return (
      <AppShell backTo="/">
        <EmptyState
          title="모임을 찾을 수 없어요"
          description="참여 코드가 맞는지 다시 확인해 주세요."
        />
      </AppShell>
    );
  }

  if (meeting.status === "CONFIRMED") {
    return <Navigate to={`/meetings/${meeting.code}/result`} replace />;
  }

  const toggleDate = (value) => {
    const dateKey = toDateKey(value);

    if (!dateKey) {
      return;
    }

    setSelectedDates((current) =>
      current.includes(dateKey)
        ? current.filter((date) => date !== dateKey)
        : [...current, dateKey].sort(),
    );

    setError("");
  };

  const handleSubmit = async () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("이름을 입력해 주세요.");
      return;
    }

    if (selectedDates.length === 0) {
      setError("가능한 날짜를 한 개 이상 선택해 주세요.");
      return;
    }

    setSubmitting(true);
    try {
    if (myParticipant) {
      await updateMyDates(meeting.code, myParticipant.name, selectedDates);
      showToast("가능한 날짜를 수정했어요.");
    } else {
      await joinMeeting(meeting.code, {
        name: trimmedName,
        dates: selectedDates,
      });
      showToast("날짜 선택을 완료했어요.");
    }

    navigate(`/meetings/${meeting.code}/result`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell backTo="/">
      <section className="meeting-intro">
        <span className="open-badge">일정 조율 중</span>
        <h1>{meeting.name}</h1>
        <p>{meeting.description || "함께 가능한 날짜를 선택해 주세요."}</p>
        <small>{formatDateRange(meeting.startDate, meeting.endDate)}</small>
      </section>

      <MeetingTabs />

      <section className="join-content">
        <div className="section-heading">
          <div>
            <span>STEP 1</span>
            <h2>참여자 이름</h2>
          </div>

          {myParticipant && <em>기존 참여 정보</em>}
        </div>

        <label className="input-with-icon participant-input">
          <UserRound size={17} />
          <input
            type="text"
            maxLength={12}
            placeholder="이름을 입력해 주세요"
            value={name}
            disabled={Boolean(myParticipant)}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
          />
        </label>

        <div className="section-heading section-heading--calendar">
          <div>
            <span>STEP 2</span>
            <h2>가능한 날짜 선택</h2>
          </div>

          <em>{selectedDates.length}개 선택</em>
        </div>

        <CalendarGrid
          month={month}
          onMonthChange={setMonth}
          startDate={meeting.startDate}
          endDate={meeting.endDate}
          selectedDates={selectedDates}
          onDateClick={toggleDate}
        />

        {selectedDates.length > 0 && (
          <div className="selected-date-list">
            <div>
              <CalendarCheck2 size={17} />
              <strong>선택한 날짜</strong>
            </div>

            <div className="date-chips">
              {selectedDates.map((dateKey) => (
                <button
                  type="button"
                  key={dateKey}
                  onClick={() => toggleDate(dateKey)}
                >
                  {formatDate(dateKey, { weekday: true })}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {error && <p className="submit-error">{error}</p>}

        <button
          className="button button--primary submit-button"
          type="button"
          disabled={submitting}
          onClick={handleSubmit}
        >
          <Check size={18} />
          {myParticipant ? "날짜 수정 완료" : "날짜 선택 완료"}
        </button>
      </section>
    </AppShell>
  );
}
