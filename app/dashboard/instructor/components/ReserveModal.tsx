import { useState } from "react";
import { createRequest } from "@/app/services/requestService";
import { inputClass, btnAction } from "@/app/components/ui/FormField";
import { notify } from "@/app/providers/ToastProvider";
import { resolveReserveDaysForDate } from "@/lib/helpers";

type Props = {
  showModal: boolean;
  setShowModal: (value: boolean) => void;
  selectedRoomName: string;
  instructorId?: number | null;
  onReserved?: () => void;
};

export default function ReserveModal({
  showModal,
  setShowModal,
  selectedRoomName,
  instructorId,
  onReserved,
}: Props) {
  const [reserveDate, setReserveDate] = useState("");
  const [reserveStart, setReserveStart] = useState("");
  const [reserveEnd, setReserveEnd] = useState("");
  const [reserveNote, setReserveNote] = useState("");

  const handleReserve = async () => {
    if (!instructorId) {
      notify("Instructor not found. Please log in again", "error");
      return;
    }

    if (!reserveDate) {
      notify("Choose a reservation date", "warning");
      return;
    }

    const resolvedDays = resolveReserveDaysForDate(
      reserveDate
    );

    if (!resolvedDays) {
      notify("Invalid reservation date", "warning");
      return;
    }

    if (!reserveStart || !reserveEnd) {
      notify("Please complete reserve details", "warning");
      return;
    }

    const payload = {
      room: selectedRoomName,
      type: "Instructor Reserve",
      days: resolvedDays,
      reserve_date: reserveDate,
      start_time: reserveStart,
      end_time: reserveEnd,
      instructor_id: instructorId,
      student_id: "MANUAL",
      student_name: reserveNote.trim() || "Instructor Reservation",
    };

    try {
      const res = await createRequest(payload);
      if (!res?.success) {
        notify(res?.message || "Failed to reserve room", "error");
        return;
      }

      notify("Room reserved successfully", "success");
      setReserveDate("");
      setReserveStart("");
      setReserveEnd("");
      setReserveNote("");
      onReserved?.();
      setShowModal(false);
    } catch (err) {
      console.error(err);
      notify("Failed to reserve room", "error");
    }
  };

  if (!showModal) return null;

  const previewDay = reserveDate
    ? resolveReserveDaysForDate(reserveDate)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-[450px] rounded-3xl border border-white/10 bg-[#0f172a]/90 p-6 shadow-2xl backdrop-blur-xl">
        <div className="mb-5">
          <h2 className="text-3xl font-bold">
            Reserve {selectedRoomName}
          </h2>
          <p className="mt-1 text-gray-400">
            One date only — the day comes from your chosen date
          </p>
        </div>

        <div className="grid gap-2">
          <label className="text-sm text-gray-400">
            Reservation date
          </label>
          <input
            type="date"
            value={reserveDate}
            onChange={(e) => setReserveDate(e.target.value)}
            className={inputClass}
          />
          {previewDay && (
            <p className="text-xs text-cyan-200/90">
              Day for this reservation:{" "}
              <span className="font-semibold text-cyan-100">
                {previewDay}
              </span>
            </p>
          )}
          <input
            type="time"
            value={reserveStart}
            onChange={(e) => setReserveStart(e.target.value)}
            className={inputClass}
          />
          <input
            type="time"
            value={reserveEnd}
            onChange={(e) => setReserveEnd(e.target.value)}
            className={inputClass}
          />
          <textarea
            placeholder="Purpose (optional)"
            value={reserveNote}
            onChange={(e) => setReserveNote(e.target.value)}
            rows={4}
            className={`${inputClass} min-h-[110px] resize-y`}
          />
        </div>

        <button
          type="button"
          onClick={handleReserve}
          className={`${btnAction} mt-4 w-full bg-cyan-600 py-3 text-sm text-white hover:bg-cyan-500`}
        >
          Reserve
        </button>

        <button
          type="button"
          onClick={() => setShowModal(false)}
          className={`${btnAction} mt-3 w-full bg-red-600 py-3 text-white hover:bg-red-500`}
        >
          Close
        </button>
      </div>
    </div>
  );
}
