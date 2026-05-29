export const TOKEN_KEY = "classeye_token";

export const authHeader = (): HeadersInit => {
  if (typeof window === "undefined") {
    return {
      Accept: "application/json",
      "Content-Type": "application/json",
    };
  }

  const token = localStorage.getItem(TOKEN_KEY);

  const headers: HeadersInit = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};