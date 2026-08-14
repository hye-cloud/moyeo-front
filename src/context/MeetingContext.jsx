import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { meetingApi } from "../api/meetingApi";

const MeetingContext = createContext(null);
const tokenKey = (code) => `moyeo_${code.toUpperCase()}_participantToken`;

const normalizeMeeting = (data) => {
  const candidateDates = data.candidateDates ?? [];
  const dates = candidateDates.map((item) => item.date).sort();
  return {
    ...data,
    code: data.meetingCode,
    name: data.title,
    candidateDates,
    startDate: dates[0] ?? "",
    endDate: dates.at(-1) ?? "",
    members: data.members ?? [],
  };
};

const normalizeParticipant = (data, meeting) => ({
  ...data,
  id: data.participantId,
  dates: (data.candidateDateIds ?? []).map(
    (id) => meeting.candidateDates.find((item) => item.id === id)?.date,
  ).filter(Boolean),
});

const mergeResult = (meeting, result) => {
  const members = new Map();
  for (const dateResult of result.dateResults ?? []) {
    for (const participant of dateResult.participants ?? []) {
      const member = members.get(participant.participantId) ?? {
        id: participant.participantId,
        name: participant.name,
        dates: [],
      };
      member.dates.push(dateResult.date);
      members.set(member.id, member);
    }
  }
  return { ...meeting, members: [...members.values()], result };
};

export function MeetingProvider({ children }) {
  const [meetings, setMeetings] = useState({});
  const [myParticipants, setMyParticipants] = useState({});
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState({});

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }, []);

  const setBusy = (code, value) =>
    setLoading((current) => ({ ...current, [code]: value }));

  const loadMeeting = useCallback(async (code, { withResult = false } = {}) => {
    if (!code) return null;
    const normalizedCode = code.toUpperCase();
    setBusy(normalizedCode, true);
    try {
      const meetingResponse = await meetingApi.getByCode(normalizedCode);
      let meeting = normalizeMeeting(meetingResponse.data);
      if (withResult) {
        const resultResponse = await meetingApi.getResult(normalizedCode);
        meeting = mergeResult(meeting, resultResponse.data);
      }
      setMeetings((current) => ({ ...current, [normalizedCode]: meeting }));

      const token = window.localStorage.getItem(tokenKey(normalizedCode));
      if (token) {
        try {
          const response = await meetingApi.getMyParticipation(normalizedCode, token);
          const participant = normalizeParticipant(response.data, meeting);
          setMyParticipants((current) => ({ ...current, [normalizedCode]: participant }));
        } catch (error) {
          if (error.status === 404 || error.status === 403) {
            window.localStorage.removeItem(tokenKey(normalizedCode));
          }
        }
      }
      return meeting;
    } finally {
      setBusy(normalizedCode, false);
    }
  }, []);

  const createMeeting = async ({ name, description, adminPassword, candidateDates }) => {
    const response = await meetingApi.create({
      title: name.trim(), description: description.trim(), adminPassword, candidateDates,
    });
    return { code: response.data.meetingCode, name, description, candidateDates };
  };

  const joinMeeting = async (code, { name, dates }) => {
    const meeting = meetings[code.toUpperCase()];
    const candidateDateIds = dates.map(
      (date) => meeting.candidateDates.find((item) => item.date === date)?.id,
    ).filter(Boolean);
    const response = await meetingApi.participate(code, { name, candidateDateIds });
    window.localStorage.setItem(tokenKey(code), response.data.participantToken);
    const participant = { id: response.data.participantId, name, dates, candidateDateIds };
    setMyParticipants((current) => ({ ...current, [code.toUpperCase()]: participant }));
    return participant;
  };

  const updateMyDates = async (code, name, dates) => {
    const normalizedCode = code.toUpperCase();
    const meeting = meetings[normalizedCode];
    const token = window.localStorage.getItem(tokenKey(normalizedCode));
    const candidateDateIds = dates.map(
      (date) => meeting.candidateDates.find((item) => item.date === date)?.id,
    ).filter(Boolean);
    const response = await meetingApi.updateMyParticipation(code, token, { name, candidateDateIds });
    const participant = normalizeParticipant(response.data, meeting);
    setMyParticipants((current) => ({ ...current, [normalizedCode]: participant }));
    return participant;
  };

  const updateMeeting = async (code, payload, adminPassword) => {
    await meetingApi.updateMeeting(code, {
      title: payload.name.trim(), description: payload.description.trim(), adminPassword,
    });
    return loadMeeting(code, { withResult: true });
  };

  const deleteParticipant = async (code, participantId, adminPassword) => {
    await meetingApi.deleteParticipant(code, participantId, adminPassword);
    return loadMeeting(code, { withResult: true });
  };

  const confirmMeeting = async (code, date, adminPassword) => {
    const meeting = meetings[code.toUpperCase()];
    const candidateDateId = meeting.candidateDates.find((item) => item.date === date)?.id;
    await meetingApi.confirmDate(code, candidateDateId, adminPassword);
    return loadMeeting(code, { withResult: true });
  };

  const value = useMemo(() => ({
    meetings, toast, loading, showToast, loadMeeting,
    getMeeting: (code) => meetings[code?.toUpperCase()] ?? null,
    getMyParticipant: (code) => myParticipants[code?.toUpperCase()] ?? null,
    createMeeting, joinMeeting, updateMyDates, updateMeeting,
    deleteParticipant, confirmMeeting,
  }), [meetings, myParticipants, toast, loading, showToast, loadMeeting]);

  return <MeetingContext.Provider value={value}>{children}</MeetingContext.Provider>;
}

export const useMeetings = () => {
  const context = useContext(MeetingContext);
  if (!context) throw new Error("useMeetings must be used inside MeetingProvider");
  return context;
};
