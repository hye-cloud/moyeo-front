import { ArrowRight, CalendarDays, Sparkles, UsersRound } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Brand from "../components/Brand";

export default function HomePage() {
  const navigate = useNavigate();
  const [meetingCode, setMeetingCode] = useState("");
  const [error, setError] = useState("");

  const handleJoin = (event) => {
    event.preventDefault();
    const normalizedCode = meetingCode.trim().toUpperCase();

    if (!normalizedCode) {
      setError("참여 코드를 입력해 주세요.");
      return;
    }

    setError("");
    navigate(`/meetings/${normalizedCode}`);
  };

  return (
    <main className="landing">
      <header className="landing__header">
        <Brand />
        <span className="status-pill">
          <span className="status-pill__dot" />
          무료로 시작하기
        </span>
      </header>

      <section className="hero">
        <div className="hero__eyebrow">
          <Sparkles size={15} />
          약속 잡기의 가장 쉬운 방법
        </div>

        <h1>
          바쁜 우리도,
          <br />
          <span>만날 날은 있으니까.</span>
        </h1>

        <p>
          친구들의 가능한 날짜를 한곳에 모아
          <br />
          모두에게 좋은 약속 날짜를 찾아보세요.
        </p>

        <button
          className="button button--primary button--large"
          type="button"
          onClick={() => navigate("/meetings/new")}
        >
          모임 만들기
          <ArrowRight size={19} />
        </button>
      </section>

      <section className="join-card" aria-labelledby="join-title">
        <div>
          <p className="join-card__label">이미 초대받았나요?</p>
          <h2 id="join-title">참여 코드로 들어가기</h2>
        </div>

        <form className="join-form" onSubmit={handleJoin}>
          <label className="sr-only" htmlFor="meeting-code">
            참여 코드
          </label>
          <input
            id="meeting-code"
            maxLength={12}
            onChange={(event) => setMeetingCode(event.target.value)}
            placeholder="예: AB12CD"
            value={meetingCode}
          />
          <button type="submit" aria-label="모임 참여하기">
            <ArrowRight size={20} />
          </button>
        </form>
        {error && <p className="field-error">{error}</p>}
        <button
          type="button"
          className="demo-link"
          onClick={() => navigate("/meetings/AB12CD/result")}
        >
          데모 결과 화면 둘러보기
          <ArrowRight size={13} />
        </button>
      </section>

      <section className="benefits" aria-label="모여의 특징">
        <article>
          <CalendarDays size={22} />
          <strong>달력으로 한눈에</strong>
          <span>가능한 날만 톡톡 선택해요</span>
        </article>
        <article>
          <UsersRound size={22} />
          <strong>가입 없이 바로</strong>
          <span>링크 하나로 함께 정해요</span>
        </article>
      </section>

      <footer className="landing__footer">
        © 2026 모여 · 우리 만날 날짜, 한 번에
      </footer>
    </main>
  );
}
