import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedError = {
      status: error.response?.status,
      message:
        error.response?.data?.message ??
        "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      errors: error.response?.data?.errors ?? null,
    };

    return Promise.reject(normalizedError);
  },
);

export default apiClient;
