import API_URL from "@/lib/api";
import { authHeader } from "@/lib/auth-header";
import { Instructor } from "@/app/types/instructor";

export const fetchInstructors =
  async (): Promise<Instructor[]> => {

    const res = await fetch(
      `${API_URL}/instructors`,
      {
        headers: authHeader(),
      }
    );

    const data = await res.json();

    return Array.isArray(data.data)
      ? data.data
      : [];
};