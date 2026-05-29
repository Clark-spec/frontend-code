export type RoomStatus = "Vacant" | "Reserved" | "Occupied";

export type Room = {
  name: string;
  status: RoomStatus;

  // ID of the active ClassRequest (IMPORTANT for sync)
  activeRequestId?: number;

  // ISO timestamp when session ends
  endDate?: string;

  // OPTIONAL (for future safety / ownership control)
  activeInstructorId?: number;
};