const FALLBACK_API_URL = "http://localhost:5000/api";

const rawApiUrl = import.meta.env.VITE_API_URL;

export const API_BASE_URL = rawApiUrl && rawApiUrl.trim()
    ? rawApiUrl.replace(/\/+$/, "")
    : FALLBACK_API_URL;
