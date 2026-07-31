import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import Toast from "./components/Toast";
import { MeetingProvider } from "./context/MeetingContext";
import CreateMeetingPage from "./pages/CreateMeetingPage";
import HomePage from "./pages/HomePage";
import JoinMeetingPage from "./pages/JoinMeetingPage";
import ManageMeetingPage from "./pages/ManageMeetingPage";
import MeetingCreatedPage from "./pages/MeetingCreatedPage";
import MeetingEntryPage from "./pages/MeetingEntryPage";
import NotFoundPage from "./pages/NotFoundPage";
import ResultPage from "./pages/ResultPage";

export default function MoyeoApp() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!mounted) {
    return (
      <div className="app-loading" aria-label="모여 화면을 불러오는 중">
        <span />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <MeetingProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/meetings/new" element={<CreateMeetingPage />} />
          <Route
            path="/meetings/new/complete"
            element={<MeetingCreatedPage />}
          />
          <Route
            path="/meetings/:meetingCode"
            element={<MeetingEntryPage />}
          />
          <Route
            path="/meetings/:meetingCode/join"
            element={<JoinMeetingPage />}
          />
          <Route
            path="/meetings/:meetingCode/result"
            element={<ResultPage />}
          />
          <Route
            path="/meetings/:meetingCode/manage"
            element={<ManageMeetingPage />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Toast />
      </MeetingProvider>
    </BrowserRouter>
  );
}
