export type Schedule = {
  id: number;
  instructor_id?: number;
  days: string;
  start_time: string;
  end_time: string;
  subject: string;
  room: string;
  units: string;

  instructor?: {
    id: number;
    name: string;
    username: string;
  };
};