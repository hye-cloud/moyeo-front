import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  LockKeyhole,
  Save,
  Trash2,
  UserRoundX,
  UsersRound,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { useMeetings } from "../context/MeetingContext";
import { formatDate } from "../utils/date";

export default function ManageMeetingPage() {
  const { meetingCode } = useParams();
  const navigate = useNavigate();
  const {
    getMeeting,
    loadMeeting,
    updateMeeting,
    deleteParticipant,
    confirmMeeting,
    showToast,
  } = useMeetings();
  const meeting = getMeeting(meetingCode);
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");
  const [meetingName, setMeetingName] = useState(meeting?.name ?? "");
  const [description, setDescription] = useState(meeting?.description ?? "");
  const [selectedDate, setSelectedDate] = useState(
    meeting?.confirmedDate ?? "",
  );
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    loadMeeting(meetingCode, { withResult: true })
      .catch(() => null)
      .finally(() => setRequested(true));
  }, [loadMeeting, meetingCode]);

  useEffect(() => {
    if (!meeting) return;
    setMeetingName(meeting.name ?? "");
    setDescription(meeting.description ?? "");
    setSelectedDate(meeting.confirmedDate ?? "");
  }, [meeting]);

  const availableDates = useMemo(() => {
    if (!meeting) return [];
    const counts = {};
    meeting.members.forEach((member) => {
      member.dates.forEach((date) => {
        counts[date] = (counts[date] ?? 0) + 1;
      });
    });
    return Object.entries(counts).sort(([dateA, countA], [dateB, countB]) => {
      if (countB !== countA) return countB - countA;
      return dateA.localeCompare(dateB);
    });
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

  const handleVerify = (event) => {
    event.preventDefault();
    if (!password.trim()) {
      setAuthError("비밀번호가 일치하지 않아요.");
      return;
    }
    setAuthenticated(true);
    setAuthError("");
  };

  const handleSave = async () => {
    if (!meetingName.trim()) {
      showToast("모임 이름을 입력해 주세요.");
      return;
    }
    await updateMeeting(meeting.code, {
      name: meetingName.trim(),
      description: description.trim(),
    }, password);
    showToast("모임 정보를 수정했어요.");
  };

  const handleDelete = async () => {
    await deleteParticipant(meeting.code, deleteTarget.id, password);
    setDeleteTarget(null);
    showToast("참여자를 삭제했어요.");
  };

  const handleConfirm = async () => {
    await confirmMeeting(meeting.code, selectedDate, password);
    setConfirmOpen(false);
    showToast("모임 날짜를 확정했어요.");
    navigate(`/meetings/${meeting.code}/result`);
  };

  if (!authenticated) {
    return (
      <AppShell
        title="관리자 확인이 필요해요"
        subtitle="모임 관리"
        backTo={`/meetings/${meeting.code}/result`}
      >
        <form className="admin-gate" onSubmit={handleVerify}>
          <span className="admin-gate__icon">
            <LockKeyhole size={28} />
          </span>
          <p>
            모임을 만들 때 설정한
            <br />
            관리자 비밀번호를 입력해 주세요.
          </p>
          <label className="input-with-icon">
            <LockKeyhole size={17} />
            <input
              type="password"
              placeholder="관리자 비밀번호"
              autoFocus
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setAuthError("");
              }}
            />
          </label>
          {authError && <p className="submit-error">{authError}</p>}
          <button
            className="button button--primary submit-button"
            type="submit"
          >
            관리 화면 들어가기
          </button>
        </form>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="모임을 관리해요"
      subtitle={`모임 코드 ${meeting.code}`}
      backTo={`/meetings/${meeting.code}/result`}
    >
      <section className="admin-section">
        <header>
          <div>
            <span>기본 정보</span>
            <h2>모임 정보 수정</h2>
          </div>
          <button type="button" onClick={handleSave}>
            <Save size={16} />
            저장
          </button>
        </header>
        <label>
          <span>모임 이름</span>
          <input
            maxLength={30}
            value={meetingName}
            onChange={(event) => setMeetingName(event.target.value)}
          />
        </label>
        <label>
          <span>모임 설명</span>
          <textarea
            maxLength={100}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <div className="locked-period">
          <LockKeyhole size={15} />
          <div>
            <strong>
              {meeting.startDate} ~ {meeting.endDate}
            </strong>
            <small>참여자가 있어 모임 기간은 수정할 수 없어요.</small>
          </div>
        </div>
      </section>

      <section className="admin-section member-admin">
        <header>
          <div>
            <span>참여자 관리</span>
            <h2>
              참여자 <em>{meeting.members.length}</em>
            </h2>
          </div>
          <UsersRound size={20} />
        </header>

        {meeting.members.length > 0 ? (
          <div className="admin-member-list">
            {meeting.members.map((member) => (
              <article key={member.id}>
                <span>{member.name.slice(0, 1)}</span>
                <div>
                  <strong>{member.name}</strong>
                  <small>가능한 날짜 {member.dates.length}개</small>
                </div>
                <button
                  type="button"
                  aria-label={`${member.name} 삭제`}
                  onClick={() => setDeleteTarget(member)}
                >
                  <Trash2 size={17} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="mini-empty">아직 참여자가 없어요.</div>
        )}
      </section>

      <section className="admin-section confirm-admin">
        <header>
          <div>
            <span>최종 결정</span>
            <h2>모임 날짜 확정</h2>
          </div>
          <CalendarCheck2 size={20} />
        </header>

        {meeting.status === "CONFIRMED" ? (
          <div className="already-confirmed">
            <CheckCircle2 size={22} />
            <div>
              <strong>{formatDate(meeting.confirmedDate, { weekday: true })}</strong>
              <span>이미 일정이 확정됐어요.</span>
            </div>
          </div>
        ) : availableDates.length > 0 ? (
          <>
            <label className="confirm-select">
              <span>확정할 날짜</span>
              <select
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
              >
                <option value="">날짜를 선택해 주세요</option>
                {availableDates.map(([date, count]) => (
                  <option value={date} key={date}>
                    {formatDate(date, { weekday: true })} · {count}명 가능
                  </option>
                ))}
              </select>
            </label>
            <div className="warning-box">
              <AlertTriangle size={17} />
              <p>
                확정 후에는 새로운 참여나 날짜 수정이 불가능해요. 결과를
                충분히 확인한 뒤 확정해 주세요.
              </p>
            </div>
            <button
              className="button button--dark submit-button"
              type="button"
              disabled={!selectedDate}
              onClick={() => setConfirmOpen(true)}
            >
              이 날짜로 확정하기
            </button>
          </>
        ) : (
          <div className="mini-empty">선택 가능한 날짜가 아직 없어요.</div>
        )}
      </section>

      {deleteTarget && (
        <Modal
          title={`${deleteTarget.name}님을 삭제할까요?`}
          subtitle="참여자 삭제"
          onClose={() => setDeleteTarget(null)}
        >
          <div className="danger-modal">
            <span>
              <UserRoundX size={23} />
            </span>
            <p>
              해당 참여자의 날짜 선택 정보도 함께 삭제됩니다. 삭제한 뒤
              참여자가 다시 참여할 수 있어요.
            </p>
            <div>
              <button type="button" onClick={() => setDeleteTarget(null)}>
                취소
              </button>
              <button type="button" onClick={handleDelete}>
                삭제
              </button>
            </div>
          </div>
        </Modal>
      )}

      {confirmOpen && (
        <Modal
          title="정말 이 날짜로 확정할까요?"
          subtitle="날짜 최종 확정"
          onClose={() => setConfirmOpen(false)}
        >
          <div className="confirm-modal">
            <strong>{formatDate(selectedDate, { weekday: true })}</strong>
            <p>확정 후 참여자들은 결과만 확인할 수 있어요.</p>
            <div>
              <button type="button" onClick={() => setConfirmOpen(false)}>
                다시 확인
              </button>
              <button type="button" onClick={handleConfirm}>
                확정하기
              </button>
            </div>
          </div>
        </Modal>
      )}
    </AppShell>
  );
}
