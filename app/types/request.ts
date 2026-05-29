// app/types/request.ts

export type RequestStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Completed";

export type RequestAction =
  | "Notify Instructor"
  | "Request Classroom Open"
  | "Manual Start"
  | "Instructor Reserve"
  | "Student Reserve";

export interface Request {
  id: number;

  type: RequestAction;

  room: string;

  days: string;

  reserve_date?: string | null;

  time?: string;

  start_time: string;

  end_time: string;
session_started?: boolean;
  status: RequestStatus;

  instructor_id?: number | null;

  instructor_name?: string;
  instructor?: {
    name?: string;
  };

  student_id?: string;

  student_name: string;

  message?: string;

  created_at?: string;
}