import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  timeout: 180000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function processVideo(videoId) {
  return api.post("/api/videos/process", { video_id: videoId });
}

export function sendQuestion(question) {
  return api.post("/api/chat", { question });
}

export function resetVideo() {
  return api.post("/api/reset");
}

export default api;
