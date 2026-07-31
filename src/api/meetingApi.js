import apiClient from "./client";

export const meetingApi = {
  create: (payload) => apiClient.post("/meetings", payload),
  getByCode: (meetingCode) => apiClient.get(`/meetings/${meetingCode}`),
  participate: (meetingCode, payload) =>
    apiClient.post(`/meetings/${meetingCode}/participants`, payload),
  getMyParticipation: (meetingCode, participantToken) =>
    apiClient.get(`/meetings/${meetingCode}/me`, {
      headers: { "X-Participant-Token": participantToken },
    }),
  updateMyDates: (meetingCode, participantToken, dates) =>
    apiClient.patch(
      `/meetings/${meetingCode}/me/availability`,
      { dates },
      { headers: { "X-Participant-Token": participantToken } },
    ),
  getResult: (meetingCode) =>
    apiClient.get(`/meetings/${meetingCode}/results`),
  verifyAdmin: (meetingCode, password) =>
    apiClient.post(`/meetings/${meetingCode}/admin/verify`, { password }),
  updateMeeting: (meetingCode, payload, adminToken) =>
    apiClient.patch(`/meetings/${meetingCode}`, payload, {
      headers: { Authorization: `Bearer ${adminToken}` },
    }),
  deleteParticipant: (meetingCode, participantId, adminToken) =>
    apiClient.delete(
      `/meetings/${meetingCode}/participants/${participantId}`,
      { headers: { Authorization: `Bearer ${adminToken}` } },
    ),
  confirmDate: (meetingCode, date, adminToken) =>
    apiClient.post(
      `/meetings/${meetingCode}/confirm`,
      { date },
      { headers: { Authorization: `Bearer ${adminToken}` } },
    ),
};
