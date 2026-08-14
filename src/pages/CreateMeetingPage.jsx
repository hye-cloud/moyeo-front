import { CalendarRange, LockKeyhole, MessageSquareText } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { useMeetings } from "../context/MeetingContext";
import { getTodayKey, parseDateKey, toDateKey } from "../utils/date";

const makeDateRange = (startDate, endDate) => {
  const dates = [];
  const cursor = parseDateKey(startDate);
  const end = parseDateKey(endDate);
  while (cursor && end && cursor <= end) {
    dates.push(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
};

const initialForm = {
  name: "",
  description: "",
  startDate: getTodayKey(),
  endDate: "",
  adminPassword: "",
};

export default function CreateMeetingPage() {
  const navigate = useNavigate();
  const { createMeeting } = useMeetings();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const maxEndDate = useMemo(() => {
    const base = parseDateKey(form.startDate);
    base.setFullYear(base.getFullYear() + 1);
    return toDateKey(base);
  }, [form.startDate]);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "모임 이름을 입력해 주세요.";
    if (!form.startDate) nextErrors.startDate = "시작일을 선택해 주세요.";
    if (!form.endDate) nextErrors.endDate = "종료일을 선택해 주세요.";
    if (form.endDate && form.endDate < form.startDate) {
      nextErrors.endDate = "종료일은 시작일보다 빠를 수 없어요.";
    }
    if (form.endDate && form.endDate > maxEndDate) {
      nextErrors.endDate = "모임 기간은 최대 1년까지 설정할 수 있어요.";
    }
    if (form.adminPassword.length < 4) {
      nextErrors.adminPassword = "관리자 비밀번호는 4자 이상 입력해 주세요.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const meeting = await createMeeting({
        ...form,
        candidateDates: makeDateRange(form.startDate, form.endDate),
      });
      navigate("/meetings/new/complete", { state: { meeting } });
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="어떤 모임을 만들까요?"
      subtitle="모임 만들기"
      backTo="/"
    >
      <form className="form-page" onSubmit={handleSubmit}>
        <div className="form-section">
          <label htmlFor="meeting-name">
            <span className="form-label">
              모임 이름 <b>필수</b>
            </span>
            <input
              id="meeting-name"
              maxLength={30}
              placeholder="예: 여름밤 한강 피크닉"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
            />
          </label>
          {errors.name && <p className="field-error">{errors.name}</p>}
          <span className="input-count">{form.name.length}/30</span>
        </div>

        <div className="form-section">
          <label htmlFor="meeting-description">
            <span className="form-label">
              간단한 설명 <em>선택</em>
            </span>
            <div className="textarea-wrap">
              <MessageSquareText size={18} />
              <textarea
                id="meeting-description"
                maxLength={100}
                placeholder="친구들에게 모임을 소개해 주세요."
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
              />
            </div>
          </label>
          <span className="input-count">{form.description.length}/100</span>
        </div>

        <div className="form-section">
          <span className="form-label">
            모임 기간 <b>필수</b>
          </span>
          <div className="date-range-fields">
            <label>
              <span>시작일</span>
              <input
                type="date"
                min={getTodayKey()}
                max={maxEndDate}
                value={form.startDate}
                onChange={(event) =>
                  updateField("startDate", event.target.value)
                }
              />
            </label>
            <span className="date-range-fields__line" />
            <label>
              <span>종료일</span>
              <input
                type="date"
                min={form.startDate}
                max={maxEndDate}
                value={form.endDate}
                onChange={(event) =>
                  updateField("endDate", event.target.value)
                }
              />
            </label>
          </div>
          {(errors.startDate || errors.endDate) && (
            <p className="field-error">{errors.startDate || errors.endDate}</p>
          )}
          <p className="form-help">
            <CalendarRange size={14} />
            가능한 날짜를 받을 기간이에요. 최대 1년까지 설정할 수 있어요.
          </p>
        </div>

        <div className="form-section">
          <label htmlFor="admin-password">
            <span className="form-label">
              관리자 비밀번호 <b>필수</b>
            </span>
            <div className="input-with-icon">
              <LockKeyhole size={17} />
              <input
                id="admin-password"
                type="password"
                minLength={4}
                maxLength={30}
                autoComplete="new-password"
                placeholder="4자 이상 입력"
                value={form.adminPassword}
                onChange={(event) =>
                  updateField("adminPassword", event.target.value)
                }
              />
            </div>
          </label>
          {errors.adminPassword && (
            <p className="field-error">{errors.adminPassword}</p>
          )}
          <p className="form-help">
            모임 정보 수정, 멤버 삭제, 날짜 확정에 사용해요.
          </p>
        </div>

        <div className="notice-box">
          <LockKeyhole size={18} />
          <div>
            <strong>비밀번호는 꼭 기억해 주세요.</strong>
            <p>
              회원가입이 없는 서비스라 비밀번호를 잊으면 관리자 기능을
              복구하기 어려워요.
            </p>
          </div>
        </div>

        {errors.submit && <p className="submit-error">{errors.submit}</p>}
        <button className="button button--primary submit-button" type="submit" disabled={submitting}>
          모임 링크 만들기
        </button>
      </form>
    </AppShell>
  );
}
