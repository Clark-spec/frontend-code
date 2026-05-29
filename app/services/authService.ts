import API_URL from "@/lib/api";

export const changeInstructorPassword = async (payload: {
  current_password: string;
  new_password: string;
}) => {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("instructor_token")
      : null;

  const res = await fetch(
    `${API_URL}/instructor/change-password`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },
      body: JSON.stringify(payload),
    }
  );

  return await res.json();
};

export const studentLogin = async (
  student_id: string
) => {
  const response = await fetch(
    `${API_URL}/student/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        student_id,
      }),
    }
  );

  return response.json();
};

export const instructorLogin = async (
  username: string,
  password: string
) => {
  const response = await fetch(
    `${API_URL}/instructor/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        password,
      }),
    }
  );

  return response.json();
};