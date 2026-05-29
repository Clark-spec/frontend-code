import { Schedule } from "@/app/types/schedule";
import { Instructor } from "@/app/types/instructor";
import {
  formatScheduleDaysDisplay,
  formatTime,
} from "@/lib/helpers";
import { Request } from "@/app/types/request";
import { normalizeRoom } from "@/lib/helpers";
import { isRequestActiveNow } from "@/lib/helpers";
import InstructorSelect from "@/app/components/ui/InstructorSelect";
import ReservationInfo from "@/app/components/ui/ReservationInfo";
import { inputClass, btnAction } from "@/app/components/ui/FormField";
import { notify } from "@/app/providers/ToastProvider";

type SelectedTime = {
  days: string;
  start: string;
  end: string;
};

type Props = {
  requests: Request[];
  allInstructors: Instructor[];
  showRoomModal: boolean;

  setShowRoomModal:
  React.Dispatch<
    React.SetStateAction<boolean>
  >;

  selectedRoom: string;

  selectedRoomSchedules: Schedule[];

  selectedTime: SelectedTime;

  activeSchedule?: Schedule;

  setSelectedTime:
  React.Dispatch<
    React.SetStateAction<SelectedTime>
  >;

  selectedInstructor: number | null;

  setSelectedInstructor:
  React.Dispatch<
    React.SetStateAction<number | null>
  >;

  sendRequest: (
    type: string
  ) => void;
  openReserveModal: () => void;
};

export default function RoomModal({
  showRoomModal,
  setShowRoomModal,
  selectedRoom,
  selectedRoomSchedules,
  selectedTime,
  setSelectedTime,
  selectedInstructor,
  setSelectedInstructor,
  sendRequest,
  openReserveModal,
  allInstructors,
  requests,
}: Props) {

  if (!showRoomModal)
    return null;

  const getRemainingTime = (
    end: string
  ) => {

    const diff =
      new Date(
        `${new Date().toDateString()} ${end}`
      ).getTime() -
      Date.now();

    if (diff <= 0)
      return "00:00:00";

    const hrs = Math.floor(
      diff / 3600000
    );

    const mins = Math.floor(
      (diff % 3600000) / 60000
    );

    const secs = Math.floor(
      (diff % 60000) / 1000
    );

    return `${hrs
      .toString()
      .padStart(
        2,
        "0"
      )}:${mins
        .toString()
        .padStart(
          2,
          "0"
        )}:${secs
          .toString()
          .padStart(
            2,
            "0"
          )}`;
  };

  const isRequestRunningNow = (
    request: Request
  ) => {
    return isRequestActiveNow(request);
  };

  const activeAdhocRequests = requests.filter(
    (r) =>
      normalizeRoom(r.room) === normalizeRoom(selectedRoom) &&
      isRequestRunningNow(r) &&
      !selectedRoomSchedules.some(
        (s) =>
          r.days === s.days &&
          r.start_time === s.start_time &&
          r.end_time === s.end_time &&
          Number(r.instructor_id) === Number(s.instructor?.id)
      )
  );

  const approvedReservations = requests
    .filter(
      (r) =>
        normalizeRoom(r.room) === normalizeRoom(selectedRoom) &&
        r.status === "Approved" &&
        (r.type === "Instructor Reserve" ||
          r.type === "Student Reserve")
    )
    .sort((a, b) => {
      if (!a.reserve_date) return 1;
      if (!b.reserve_date) return -1;
      return a.reserve_date.localeCompare(b.reserve_date);
    });

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[32px] border border-white/10 bg-[#0f172a]/95 p-8 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95">

        {/* HEADER */}
        <div className="mb-6">

          <h2 className="text-3xl font-bold">
            {selectedRoom}
          </h2>

          <p className="mt-1 text-gray-400">
            Room schedules and request form
          </p>

        </div>

        {/* SCHEDULES */}
        {selectedRoomSchedules.length ===
          0 ? (
          <div className="rounded-2xl border border-white/10 bg-black/20 p-5 text-center text-gray-400">
            No schedules assigned
          </div>
        ) : (
          <div className="mb-6 max-h-72 space-y-3 overflow-y-auto pr-2">

            {selectedRoomSchedules.map(
              (s) => {

                const activeRequest = requests.find((r) => {
                  return (
                    normalizeRoom(r.room) === normalizeRoom(selectedRoom) &&
                    isRequestRunningNow(r) &&
                    r.days === s.days &&
                    r.start_time === s.start_time &&
                    r.end_time === s.end_time &&
                    Number(r.instructor_id) === Number(s.instructor?.id)
                  );
                });

                const isActive = !!activeRequest;

                return (
                  <div
                    key={s.id}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >

                    <div className="flex items-start justify-between">

                      <div>

                        <h3 className="text-lg font-bold text-green-400">
                          {s.subject}
                        </h3>

                        <p className="mt-1 text-sm text-blue-400">
                          Instructor:{" "}
                          {s.instructor
                            ?.name ||
                            "Unknown"}
                        </p>

                        <p className="mt-1 text-sm text-gray-300">
                          {formatScheduleDaysDisplay(s.days)} •{" "}
                          {formatTime(
                            s.start_time
                          )}{" "}
                          -{" "}
                          {formatTime(
                            s.end_time
                          )}
                        </p>

                      </div>

                      {isActive && (
                        <div className="text-right">

                          <div className="rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
                            🔴 IN SESSION
                          </div>

                          <p className="mt-2 text-xs text-yellow-400">
                            Remaining:
                            {" "}
                            {getRemainingTime(
                              s.end_time
                            )}
                          </p>

                        </div>
                      )}

                    </div>

                  </div>
                );
              }
            )}

          </div>
        )}

        {activeAdhocRequests.length > 0 && (
          <div className="mb-6 space-y-3">
            {activeAdhocRequests.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-red-300">
                      Student Room Use
                    </h3>
                    <p className="mt-1 text-sm text-gray-200">
                      {r.days} • {formatTime(r.start_time)} - {formatTime(r.end_time)}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
                      🔴 IN SESSION
                    </div>
                    <p className="mt-2 text-xs text-yellow-300">
                      Remaining: {getRemainingTime(r.end_time)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {approvedReservations.length > 0 && (
          <div className="mb-6 space-y-3">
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

        {/* FORM */}
        <div className="grid gap-3">

          <input
            placeholder="Today only (e.g. F or Friday)"
            value={selectedTime.days}
            onChange={(e) =>
              setSelectedTime({
                ...selectedTime,
                days: e.target.value,
              })
            }
            className={inputClass}
          />

          <input
            type="time"
            value={selectedTime.start}
            onChange={(e) =>
              setSelectedTime({
                ...selectedTime,
                start: e.target.value,
              })
            }
            className={inputClass}
          />

          <input
            type="time"
            value={selectedTime.end}
            onChange={(e) =>
              setSelectedTime({
                ...selectedTime,
                end: e.target.value,
              })
            }
            className={inputClass}
          />

          <InstructorSelect
            value={selectedInstructor}
            onChange={setSelectedInstructor}
            instructors={allInstructors}
          />

        </div>

        {/* ACTIONS */}
        <div className="mt-6 sticky bottom-0 bg-[#0f172a]/95 pt-3">

          <button
            type="button"
            onClick={() => {
              if (!selectedInstructor) {
                notify("Please select an instructor", "warning");
                return;
              }
              if (
                !selectedTime.days ||
                !selectedTime.start ||
                !selectedTime.end
              ) {
                notify("Complete the schedule fields first", "warning");
                return;
              }
              sendRequest("Request Classroom Open");
              setShowRoomModal(false);
            }}
            className={`${btnAction} w-full cursor-pointer bg-green-600 py-3 text-white hover:bg-green-500`}
          >
            Send Request
          </button>

          <button
            type="button"
            onClick={openReserveModal}
            className={`${btnAction} mt-3 w-full cursor-pointer bg-cyan-700 py-3 text-white hover:bg-cyan-600`}
          >
            Reserve
          </button>

          <button
            type="button"
            onClick={() => setShowRoomModal(false)}
            className={`${btnAction} mt-3 w-full cursor-pointer bg-red-600 py-3 text-white hover:bg-red-500`}
          >
            Close
          </button>

        </div>

      </div>

    </div>
  );
}