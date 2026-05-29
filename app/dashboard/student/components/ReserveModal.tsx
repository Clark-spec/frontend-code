import { useState } from "react";
import { Instructor } from "@/app/types/instructor";
import { createRequest } from "@/app/services/requestService";
import InstructorSelect from "@/app/components/ui/InstructorSelect";
import { inputClass, btnAction } from "@/app/components/ui/FormField";
import { notify } from "@/app/providers/ToastProvider";
import { resolveReserveDaysForDate } from "@/lib/helpers";

type Props = {
  showModal: boolean;
  setShowModal: (value: boolean) => void;
  selectedRoomName: string;
  studentId: string;
  studentName: string;
  allInstructors: Instructor[];
  onReserved?: () => void;
};

export default function ReserveModal({
  showModal,
  setShowModal,
  selectedRoomName,
  studentId,
  studentName,
  allInstructors,
  onReserved,
}: Props) {
  const [reserveDate, setReserveDate] = useState("");
  const [reserveStart, setReserveStart] = useState("");
  const [reserveEnd, setReserveEnd] = useState("");
  const [reserveNote, setReserveNote] = useState("");
  const [selectedInstructor, setSelectedInstructor] =
    useState<number | null>(null);

  const handleReserve = async () => {
    if (!selectedInstructor) {
      notify("Please select an instructor first", "warning");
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
      notify("Please complete all reserve details", "warning");
      return;
    }

    const payload = {
      room: selectedRoomName,
      type: "Student Reserve",
      days: resolvedDays,
      reserve_date: reserveDate,
      start_time: reserveStart,
      end_time: reserveEnd,
      instructor_id: selectedInstructor,
      student_id: studentId,
      student_name: reserveNote.trim() || studentName,
    };

    try {
      const res = await createRequest(payload);
      if (!res?.success) {
        notify(res?.message || "Failed to reserve room", "error");
        return;
      }

      notify(
        "Reservation sent — waiting for instructor approval",
        "success"
      );
      setReserveDate("");
      setReserveStart("");
      setReserveEnd("");
      setReserveNote("");
      setSelectedInstructor(null);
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
    <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0f172a]/95 p-6 shadow-2xl backdrop-blur-xl">
        <div className="mb-5">
          <h2 className="text-3xl font-bold text-white">
            Reserve {selectedRoomName}
          </h2>
          <p className="mt-1 text-gray-400">
            One date only — requires instructor approval
          </p>
        </div>

        <div className="grid gap-3">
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
            <p className="text-xs text-cyan-300/90">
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
          <InstructorSelect
            value={selectedInstructor}
            onChange={setSelectedInstructor}
            instructors={allInstructors}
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
