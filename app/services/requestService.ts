import API_URL from "@/lib/api";
import { authHeader } from "@/lib/auth-header";

export const fetchRequests = async (
  query = ""
) => {
  const res = await fetch(
    `${API_URL}/requests${query}`,
    {
      headers: authHeader(),
    }
  );

  return await res.json();
};

export const createRequest = async (
  payload: any
) => {
  const res = await fetch(
    `${API_URL}/requests`,
    {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(payload),
    }
  );

  return await res.json();
};

export const updateRequest = async (
  id: number,
  payload: any
) => {
  const res = await fetch(
    `${API_URL}/requests/${id}`,
    {
      method: "PUT",
      headers: authHeader(),
      body: JSON.stringify(payload),
    }
  );

  return await res.json();
};

export const deleteRequest = async (
  id: number,
  userId: number | string,
  role: "student" | "instructor"
) => {
  const res = await fetch(
    `${API_URL}/requests/${id}?user_id=${userId}&role=${role}`,
    {
      method: "DELETE",
      headers: authHeader(),
    }
  );

  return await res.json();
};
export const startSession = async (
  id: number,
  type: "request" | "schedule"
) => {
  const res = await fetch(
    `${API_URL}/requests/start/${id}?type=${type}`,
    {
      method: "POST",
      headers: authHeader(),
    }
  );

  return await res.json();
};

export const endSession = async (
  id: number,
  actor: {
    role: "student" | "instructor";
    userId: number | string;
  }
) => {
  const res = await fetch(
    `${API_URL}/requests/end/${id}?role=${actor.role}&user_id=${actor.userId}`,
    {
      method: "POST",
      headers: authHeader(),
    }
  );

  return await res.json();
};