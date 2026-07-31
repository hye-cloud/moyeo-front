"use client";

import { createContext, useContext, useState } from "react";
import { DEMO_MEETING } from "../data/demoMeeting";

const MeetingContext = createContext(null);
const STORAGE_KEY = "moyeo-demo-meetings";

const cloneDemo = () => JSON.parse(JSON.stringify(DEMO_MEETING));

const loadMeetings = () => {
  if (typeof window === "undefined") {
    return { [DEMO_MEETING.code]: cloneDemo() };
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored
      ? JSON.parse(stored)
      : { [DEMO_MEETING.code]: cloneDemo() };
  } catch {
    return { [DEMO_MEETING.code]: cloneDemo() };
  }
};

const makeCode = () =>
  Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, "M");

export function MeetingProvider({ children }) {
  const [meetings, setMeetings] = useState(loadMeetings);
  const [toast, setToast] = useState("");

  const save = (updater) => {
    setMeetings((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;

      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }

      return next;
    });
  };

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  const getMeeting = (code) => meetings[code?.toUpperCase()] ?? null;

  const createMeeting = (payload) => {
    let code = makeCode();
    while (meetings[code]) code = makeCode();

    const meeting = {
      ...payload,
      code,
      status: "OPEN",
      confirmedDate: null,
      createdAt: new Date().toISOString(),
      members: [],
    };

    save((current) => ({ ...current, [code]: meeting }));
    return meeting;
  };

  const joinMeeting = (code, { name, dates }) => {
    const normalizedCode = code.toUpperCase();
    const token = crypto.randomUUID();
    let participant;

    save((current) => {
      const meeting = current[normalizedCode];
      participant = {
        id: Date.now(),
        name,
        dates,
        token,
      };

      return {
        ...current,
        [normalizedCode]: {
          ...meeting,
          members: [...meeting.members, participant],
        },
      };
    });

    window.localStorage.setItem(
      `moyeo_${normalizedCode}_participantToken`,
      token,
    );
    return participant;
  };

  const updateMyDates = (code, token, dates) => {
    const normalizedCode = code.toUpperCase();
    save((current) => {
      const meeting = current[normalizedCode];
      return {
        ...current,
        [normalizedCode]: {
          ...meeting,
          members: meeting.members.map((member) =>
            member.token === token ? { ...member, dates } : member,
          ),
        },
      };
    });
  };

  const verifyAdmin = (code, password) =>
    getMeeting(code)?.adminPassword === password;

  const updateMeeting = (code, payload) => {
    const normalizedCode = code.toUpperCase();
    save((current) => ({
      ...current,
      [normalizedCode]: {
        ...current[normalizedCode],
        ...payload,
      },
    }));
  };

  const deleteParticipant = (code, participantId) => {
    const normalizedCode = code.toUpperCase();
    save((current) => {
      const meeting = current[normalizedCode];
      return {
        ...current,
        [normalizedCode]: {
          ...meeting,
          members: meeting.members.filter(
            (member) => member.id !== participantId,
          ),
        },
      };
    });
  };

  const confirmMeeting = (code, date) =>
    updateMeeting(code, { status: "CONFIRMED", confirmedDate: date });

  const getMyParticipant = (code) => {
    const meeting = getMeeting(code);
    if (!meeting || typeof window === "undefined") return null;

    const token = window.localStorage.getItem(
      `moyeo_${meeting.code}_participantToken`,
    );
    return meeting.members.find((member) => member.token === token) ?? null;
  };

  const resetDemo = () => {
    const next = { [DEMO_MEETING.code]: cloneDemo() };
    window.localStorage.removeItem(
      `moyeo_${DEMO_MEETING.code}_participantToken`,
    );
    save(next);
    showToast("데모 데이터가 초기화됐어요.");
  };

  const value = {
    meetings,
    toast,
    showToast,
    getMeeting,
    createMeeting,
    joinMeeting,
    updateMyDates,
    verifyAdmin,
    updateMeeting,
    deleteParticipant,
    confirmMeeting,
    getMyParticipant,
    resetDemo,
  };

  return (
    <MeetingContext.Provider value={value}>
      {children}
    </MeetingContext.Provider>
  );
}

export const useMeetings = () => {
  const context = useContext(MeetingContext);
  if (!context) {
    throw new Error("useMeetings must be used inside MeetingProvider");
  }
  return context;
};
