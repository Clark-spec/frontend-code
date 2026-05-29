import API_URL from "@/lib/api";
import { authHeader } from "@/lib/auth-header";

export const fetchSchedules = async (
  instructorId?: number
) => {
  try {
    const url = instructorId
      ? `${API_URL}/schedules?instructor_id=${instructorId}`
      : `${API_URL}/schedules`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...authHeader(),
      },
    });

    if (!res.ok) {
      throw new Error(
        `Fetch failed: ${res.status}`
      );
    }

    return await res.json();

  } catch (err) {
    console.error(
      "fetchSchedules ERROR:",
      err
    );

    return {
      success: false,
      data: [],
    };
  }
};

export const createSchedule = async (
  payload: any
) => {
  try {
    const res = await fetch(
      `${API_URL}/schedules`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
          ...authHeader(),
        },
        body: JSON.stringify(payload),
      }
    );

    return await res.json();

  } catch (err) {
    console.error(
      "createSchedule ERROR:",
      err
    );

    return {
      success: false,
      message: "Failed to create",
    };
  }
};

export const updateSchedule = async (
  id: number,
  payload: any
) => {
  try {
    const res = await fetch(
      `${API_URL}/schedules/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type":
            "application/json",
          ...authHeader(),
        },
        body: JSON.stringify(payload),
      }
    );

    return await res.json();

  } catch (err) {
    console.error(
      "updateSchedule ERROR:",
      err
    );

    return {
      success: false,
      message: "Failed to update",
    };
  }
};

export const deleteSchedule = async (
  id: number
) => {
  try {
    const res = await fetch(
      `${API_URL}/schedules/${id}`,
      {
        method: "DELETE",
        headers: {
          ...authHeader(),
        },
      }
    );

    return await res.json();

  } catch (err) {
    console.error(
      "deleteSchedule ERROR:",
      err
    );

    return {
      success: false,
      message: "Failed to delete",
    };
  }
};