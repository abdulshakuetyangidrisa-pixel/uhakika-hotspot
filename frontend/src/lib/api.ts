const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export const getToken = () => {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("uhakika_token") || "";
};

export const api = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data as T;
};
