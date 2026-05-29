import { Schedule } from "@/app/types/schedule";
import { Request } from "@/app/types/request";
import { formatTime } from "@/lib/helpers";
import { isRequestActiveNow, normalizeRoom } from "@/lib/helpers";
import ReservationInfo from "@/app/components/ui/ReservationInfo";

type Props = {
  showModal: boolean;
  setShowModal: (value: boolean) => void;

  selectedRoomName: string;
  selectedRoomSchedules: Schedule[];
  activeRequests: Request[];
};

export default function RoomModal({
  showModal,
  setShowModal,
  selectedRoomName,
  selectedRoomSchedules,
  activeRequests,
}: Props) {
  const approvedReservations = activeRequests
    .filter(
      (r) =>
        normalizeRoom(r.room) ===
          normalizeRoom(selectedRoomName) &&
        (r.type === "Instructor Reserve" ||
          r.type === "Student Reserve") &&
        r.status === "Approved"
    )
    .sort((a, b) => {
      if (!a.reserve_date) return 1;
      if (!b.reserve_date) return -1;
      return a.reserve_date.localeCompare(b.reserve_date);
    });

  if (!showModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">

      <div className="w-[450px] rounded-3xl border border-white/10 bg-[#0f172a]/90 p-6 shadow-2xl backdrop-blur-xl">

        <div className="mb-5">
          <h2 className="text-3xl font-bold">
            {selectedRoomName}
          </h2>

          <p className="mt-1 text-gray-400">
            Room schedule overview
          </p>
        </div>

        {selectedRoomSchedules.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-black/20 p-5 text-center text-gray-400">
            No schedules assigned
          </div>
        ) : (
          <div className="space-y-3">

            {selectedRoomSchedules.map((s) => {
              const isActiveSchedule = activeRequests.some(
                (r) =>
                  normalizeRoom(r.room) === normalizeRoom(selectedRoomName) &&
                  isRequestActiveNow(r) &&
                  r.days === s.days &&
                  r.start_time === s.start_time &&
                  r.end_time === s.end_time &&
                  Number(r.instructor_id) === Number(s.instructor?.id)
              );

              return (
                <div
                  key={s.id}
                  className="rounded-2xl border border-white/10 bg-black/20 p-4"
                >
                {isActiveSchedule && (
                  <div className="mb-2 inline-flex rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-400">
                    LIVE SESSION
                  </div>
                )}

                <h3 className="text-lg font-bold text-green-400">
                  {s.subject}
                </h3>

                <p className="mt-1 text-sm text-blue-400">
                  Instructor:{" "}
                  {s.instructor?.name ||
                    "Unknown"}
                </p>

                <p className="mt-2 text-sm text-gray-300">
                  {s.days} •{" "}
                  {formatTime(s.start_time)} -{" "}
                  {formatTime(s.end_time)}
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Units: {s.units}
                </p>

                </div>
              );
            })}

          </div>
        )}

        {approvedReservations.length > 0 && (
          <div className="mt-4 space-y-3">
            <p className="text-sm font-semibold text-cyan-300">
              Reserved Schedules
            </p>
            {approvedReservations.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4"
              >
                <ReservationInfo reservation={r} />
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() =>
            setShowModal(false)
          }
          className="mt-6 w-full cursor-pointer rounded-2xl bg-red-600 py-3 font-semibold transition hover:bg-red-500"
        >
          Close
        </button>

      </div>
    </div>
  );
}