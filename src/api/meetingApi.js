import apiClient from "./client";

const participantHeaders = (participantToken) => ({
  "X-Participant-Token": participantToken,
});

export const meetingApi = {
  create: (payload) => apiClient.post("/meetings", payload),
  getByCode: (meetingCode) => apiClient.get(`/meetings/${meetingCode}`),
  getResult: (meetingCode) => apiClient.get(`/meetings/${meetingCode}/results`),

  participate: (meetingCode, payload) =>
    apiClient.post(`/meetings/${meetingCode}/participants`, payload),
  getMyParticipation: (meetingCode, participantToken) =>
    apiClient.get(`/meetings/${meetingCode}/participants/me`, {
      headers: participantHeaders(participantToken),
    }),
  updateMyParticipation: (meetingCode, participantToken, payload) =>
    apiClient.patch(`/meetings/${meetingCode}/participants/me`, payload, {
      headers: participantHeaders(participantToken),
    }),

  updateMeeting: (meetingCode, payload) =>
    apiClient.patch(`/meetings/${meetingCode}/admin`, payload),
  deleteMeeting: (meetingCode, adminPassword) =>
    apiClient.delete(`/meetings/${meetingCode}/admin`, {
      data: { adminPassword },
    }),
  deleteParticipant: (meetingCode, participantId, adminPassword) =>
    apiClient.delete(
      `/meetings/${meetingCode}/admin/participants/${participantId}`,
      { data: { adminPassword } },
    ),
  confirmDate: (meetingCode, candidateDateId, adminPassword) =>
    apiClient.patch(`/meetings/${meetingCode}/admin/confirmation`, {
      candidateDateId,
      adminPassword,
    }),
};
