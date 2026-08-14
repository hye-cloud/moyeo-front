import {
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Clipboard,
  Crown,
  Settings2,
  Sparkles,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import CalendarGrid from "../components/CalendarGrid";
import EmptyState from "../components/EmptyState";
import MeetingTabs from "../components/MeetingTabs";
import Modal from "../components/Modal";
import { useMeetings } from "../context/MeetingContext";
import { formatDate, formatDateRange, parseDateKey } from "../utils/date";

export default function ResultPage() {
  const { meetingCode } = useParams();
  const navigate = useNavigate();
  const { getMeeting, getMyParticipant, showToast, loadMeeting } = useMeetings();
  const meeting = getMeeting(meetingCode);
  const myParticipant = getMyParticipant(meetingCode);
  const [month, setMonth] = useState(
    meeting ? parseDateKey(meeting.startDate) : new Date(),
  );
  const [focusedDate, setFocusedDate] = useState(null);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    loadMeeting(meetingCode, { withResult: true })
      .catch(() => null)
      .finally(() => setRequested(true));
  }, [loadMeeting, meetingCode]);

  useEffect(() => {
    if (meeting?.startDate) setMonth(parseDateKey(meeting.startDate));
  }, [meeting?.startDate]);

  const availability = (() => {
    if (!meeting) return {};

    return meeting.members.reduce((accumulator, member) => {
      member.dates.forEach((date) => {
        accumulator[date] ??= [];
        accumulator[date].push(member.name);
      });
      return accumulator;
    }, {});
  })();

  const topDates = Object.entries(availability)
    .sort(([dateA, membersA], [dateB, membersB]) => {
      if (membersB.length !== membersA.length) {
        return membersB.length - membersA.length;
      }
      return dateA.localeCompare(dateB);
    })
    .slice(0, 3);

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

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    showToast("모임 링크를 복사했어요.");
  };

  const isConfirmed = meeting.status === "CONFIRMED";
  const focusedMembers = focusedDate ? availability[focusedDate] ?? [] : [];

  return (
    <AppShell backTo="/">
      <section className="meeting-intro meeting-intro--result">
        <span className={isConfirmed ? "confirmed-badge" : "open-badge"}>
          {isConfirmed ? "일정 확정" : "일정 조율 중"}
        </span>
        <h1>{meeting.name}</h1>
        <p>{meeting.description}</p>
        <small>{formatDateRange(meeting.startDate, meeting.endDate)}</small>
      </section>

      <MeetingTabs disabled={isConfirmed} />

      {isConfirmed && (
        <section className="confirmed-hero">
          <span>
            <CheckCircle2 size={26} />
          </span>
          <p>모임 일정이 확정됐어요!</p>
          <h2>{formatDate(meeting.confirmedDate, { weekday: true })}</h2>
          <small>
            {availability[meeting.confirmedDate]?.length ?? 0}명이 가능한
            날짜예요
          </small>
        </section>
      )}

      <section className="result-overview">
        <div className="participant-count">
          <div>
            <Users size={18} />
            <span>현재 참여자</span>
          </div>
          <strong>
            {meeting.members.length}
            <small>명</small>
          </strong>
        </div>
        <button type="button" className="copy-link-button" onClick={copyLink}>
          <Clipboard size={17} />
          참여 링크 복사
        </button>
      </section>

      {!isConfirmed && (
        <section className="recommendations">
          <div className="section-title-row">
            <div>
              <span>
                <Sparkles size={14} />
                모여의 추천
              </span>
              <h2>모두에게 좋은 날짜</h2>
            </div>
            <small>참여 인원순</small>
          </div>

          {topDates.length > 0 ? (
            <div className="ranking-list">
              {topDates.map(([date, members], index) => {
                const ratio = meeting.members.length
                  ? Math.round((members.length / meeting.members.length) * 100)
                  : 0;

                return (
                  <button
                    type="button"
                    key={date}
                    className={`ranking-card ranking-card--${index + 1}`}
                    onClick={() => setFocusedDate(date)}
                  >
                    <span className="ranking-card__rank">
                      {index === 0 ? <Crown size={17} /> : index + 1}
                    </span>
                    <div>
                      <strong>{formatDate(date, { weekday: true })}</strong>
                      <div className="ranking-progress">
                        <span style={{ width: `${ratio}%` }} />
                      </div>
                    </div>
                    <p>
                      <strong>{members.length}</strong> / {meeting.members.length}명
                      <small>{ratio}% 가능</small>
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mini-empty">아직 선택된 날짜가 없어요.</div>
          )}
        </section>
      )}

      <section className="result-calendar-section">
        <div className="section-title-row">
          <div>
            <span>전체 참여 결과</span>
            <h2>날짜별 가능한 인원</h2>
          </div>
          <div className="heat-legend" aria-label="참여율 색상">
            <i className="heat-1" />
            <i className="heat-2" />
            <i className="heat-3" />
            <small>많음</small>
          </div>
        </div>

        <CalendarGrid
          month={month}
          onMonthChange={setMonth}
          startDate={meeting.startDate}
          endDate={meeting.endDate}
          availability={availability}
          totalMembers={meeting.members.length}
          resultMode
          confirmedDate={meeting.confirmedDate}
          onDateClick={setFocusedDate}
        />
        <p className="calendar-caption">
          날짜를 누르면 가능한 멤버를 확인할 수 있어요.
        </p>
      </section>

      {myParticipant && !isConfirmed && (
        <section className="my-selection">
          <div className="section-title-row">
            <div>
              <span>내 참여 정보</span>
              <h2>{myParticipant.name}님이 고른 날짜</h2>
            </div>
            <CalendarCheck size={21} />
          </div>
          <div className="date-chips date-chips--static">
            {myParticipant.dates.map((date) => (
              <span key={date}>{formatDate(date, { weekday: true })}</span>
            ))}
          </div>
          <button
            type="button"
            className="outline-button"
            onClick={() => navigate(`/meetings/${meeting.code}/join`)}
          >
            내 날짜 수정하기
            <ChevronRight size={17} />
          </button>
          <p className="token-note">
            이 브라우저에 저장된 참여자 토큰으로 본인을 확인했어요.
          </p>
        </section>
      )}

      <section className="manage-entry">
        <button
          className="button button--dark submit-button"
          type="button"
          onClick={() => navigate(`/meetings/${meeting.code}/manage`)}
        >
          <Settings2 size={18} />
          모임 관리하기
        </button>
        <p>모임 생성 시 설정한 관리자 비밀번호가 필요해요.</p>
      </section>

      {focusedDate && (
        <Modal
          title={formatDate(focusedDate, { weekday: true })}
          subtitle={`${focusedMembers.length}명 가능`}
          onClose={() => setFocusedDate(null)}
        >
          {focusedMembers.length > 0 ? (
            <div className="member-chip-list">
              {focusedMembers.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </div>
          ) : (
            <p className="modal-empty">아직 이 날짜를 선택한 사람이 없어요.</p>
          )}
        </Modal>
      )}
    </AppShell>
  );
}
