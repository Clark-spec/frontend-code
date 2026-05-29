import { Room, RoomStatus } from "@/app/types/room";
import { Schedule } from "@/app/types/schedule";
import { useEffect, useState } from "react";
import { endSession, startSession } from "@/app/services/requestService";
import { Request } from "@/app/types/request";
import {
  formatScheduleDaysDisplay,
  formatTime,
  isCompatibleWithInstructorSchedule,
  isFutureReserveDate,
  isNowWithinSlot,
  isReservationType,
  isTodayInDays,
  normalizeRoom,
  reservationMatchesToday,
  timesOverlap,
} from "@/lib/helpers";
import { notify } from "@/app/providers/ToastProvider";
import ReservationInfo from "@/app/components/ui/ReservationInfo";

type Props = {
  rooms: Room[];
  activeRequests: Request[];
  getRoomSchedule: (roomName: string) => Schedule[];
  updateRoomStatus: (
    roomName: string,
    status: RoomStatus
  ) => void;
  openRoom: (roomName: string) => void;
  openReserveModal: (roomName: string) => void;
  startRoom: (
    roomName: string,
    schedule: Schedule
  ) => void;
  refreshRequests?: () => void;
};

export default function RoomCards({
  rooms,
  activeRequests,
  getRoomSchedule,
  openRoom,
  openReserveModal,
  startRoom,
  updateRoomStatus,
  refreshRequests,
}: Props) {

  const [, forceUpdate] = useState(0);

  const [instructorId, setInstructorId] =
    useState<number | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate((p) => p + 1);
    }, 1000);

    return () =>
      clearInterval(interval);
  }, []);

  const now = Date.now();

  useEffect(() => {
    const stored =
      localStorage.getItem(
        "instructor"
      );

    if (!stored) return;

    try {
      const parsed = JSON.parse(stored);

      setInstructorId(
        parsed?.id ?? null
      );

    } catch {
      console.error(
        "Invalid instructor data"
      );
    }
  }, []);

  const getRemainingTime = (
    endDate?: string
  ) => {
    if (!endDate) return null;

    const diff =
      new Date(endDate).getTime() -
      now;

    if (diff <= 0)
      return "00:00:00";

    const hrs = Math.floor(
      diff / 3600000
    );

    const min = Math.floor(
      (diff % 3600000) / 60000
    );

    const sec = Math.floor(
      (diff % 60000) / 1000
    );

    return `${hrs
      .toString()
      .padStart(2, "0")}:${min
        .toString()
        .padStart(2, "0")}:${sec
          .toString()
          .padStart(2, "0")}`;
  };

  useEffect(() => {
    rooms.forEach((room) => {
      if (!room.endDate) return;

      const diff =
        new Date(room.endDate).getTime() -
        Date.now();

      if (
        diff <= 0 &&
        room.status === "Occupied"
      ) {
        updateRoomStatus(
          room.name,
          "Vacant"
        );
      }
    });
  }, [
    now,
    rooms,
    updateRoomStatus,
  ]);

  const handleEndSession =
    async (requestId?: number) => {
      if (
        !requestId ||
        instructorId === null
      )
        return;

      try {
        const res = await endSession(
          requestId,
          {
            role: "instructor",
            userId: Number(instructorId),
          }
        );

        if (!res.success) {
          notify(res.message || "Failed to end session", "error");
          return;
        }

        notify("Class ended successfully", "success");

        const ended = activeRequests.find(
          (r) => r.id === requestId
        );
        if (ended?.room) {
          updateRoomStatus(
            normalizeRoom(ended.room),
            "Vacant"
          );
        }

        refreshRequests?.();

      } catch (err) {
        console.error(err);

        notify("Failed to end session", "error");
      }
    };

  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2">

      {rooms.map((room) => {

        const classes =
          getRoomSchedule(room.name);

        const currentClass =
          classes.find((c) => {
            return (
              isTodayInDays(c.days) &&
              isNowWithinSlot(
                c.start_time,
                c.end_time
              )
            );
          });

        const activeRequest =
          activeRequests.find(
            (r: any) => {
              const hasStarted =
                Number(r.session_started) === 1 ||
                r.session_started === true ||
                r.session_started === "1" ||
                r.session_started === "true";
              const isManualRequest =
                r.type === "Manual Start" ||
                String(r.student_id) === "MANUAL";
              const isWithinCurrentSlot =
                isTodayInDays(r.days) &&
                isNowWithinSlot(
                  r.start_time,
                  r.end_time
                );

              // Approved requests should occupy during active slot.
              // Manual sessions still require explicit "start".
              const isLiveNow =
                r.status === "Approved" &&
                isWithinCurrentSlot &&
                (hasStarted || !isManualRequest);

              return (
                normalizeRoom(r.room) ===
                normalizeRoom(room.name) &&
                isLiveNow
              );
            }
          );

        const hasSessionStarted = (r: Request) =>
          Number(r.session_started) === 1 ||
          r.session_started === true ||
          r.session_started === "1" ||
          r.session_started === "true";

        const roomReservations = activeRequests.filter(
          (r: Request) =>
            normalizeRoom(r.room) ===
              normalizeRoom(room.name) &&
            r.status === "Approved" &&
            isReservationType(r.type)
        );

        const currentReservation =
          roomReservations.find(
            (r) =>
              reservationMatchesToday(r) &&
              isNowWithinSlot(
                r.start_time,
                r.end_time
              ) &&
              !hasSessionStarted(r)
          ) || null;

        const upcomingReservations = roomReservations
          .filter((r) => {
            if (
              currentReservation &&
              r.id === currentReservation.id
            ) {
              return false;
            }
            if (
              r.reserve_date &&
              isFutureReserveDate(r.reserve_date)
            ) {
              return true;
            }
            if (
              r.reserve_date &&
              reservationMatchesToday(r) &&
              !isNowWithinSlot(
                r.start_time,
                r.end_time
              ) &&
              !hasSessionStarted(r)
            ) {
              return true;
            }
            return false;
          })
          .sort((a, b) => {
            if (!a.reserve_date) return 1;
            if (!b.reserve_date) return -1;
            return a.reserve_date.localeCompare(
              b.reserve_date
            );
          });

        const isActive =
          !!activeRequest;

        const displaySchedule =
          activeRequest &&
          (classes.find((c) =>
            isCompatibleWithInstructorSchedule(
              {
                days: activeRequest.days,
                start_time: activeRequest.start_time,
                end_time: activeRequest.end_time,
                instructor_id:
                  activeRequest.instructor_id,
                room: activeRequest.room,
              },
              {
                days: c.days,
                start_time: c.start_time,
                end_time: c.end_time,
                instructor_id: c.instructor?.id,
                room: c.room,
              }
            )
          ) ||
            currentClass);

        const handleStartReserved =
          async (requestId: number) => {
            try {
              const res =
                await startSession(
                  requestId,
                  "request"
                );
              if (!res?.success) {
                notify(
                  res?.message ||
                    "Failed to start reserved session",
                  "error"
                );
                return;
              }
              refreshRequests?.();
            } catch (err) {
              console.error(err);
              notify("Failed to start reserved session", "error");
            }
          };

        return (
          <div
            key={room.name}
            onClick={() =>
              openRoom(room.name)
            }
            className="group cursor-pointer rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl hover:border-blue-500/30 hover:bg-white/10 active:scale-[0.99]"
          >
            <div className="flex items-start justify-between">

              <div>
                <h3 className="text-2xl font-bold">
                  {room.name}
                </h3>

                <p className="mt-1 text-sm text-gray-400">
                  Smart classroom monitoring
                </p>
              </div>

              <span
                className={`rounded-full px-4 py-1 text-xs font-bold tracking-wide ${isActive
                  ? "bg-red-500/20 text-red-400"
                  : "bg-green-500/20 text-green-400"
                  }`}
              >
                {isActive
                  ? "LIVE"
                  : "VACANT"}
              </span>

            </div>

            <div className="mt-5 space-y-3">

              {isActive && activeRequest ? (

                <div
                  className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4"
                >

                  <p className="font-semibold text-red-400">
                    🔴 ACTIVE SESSION
                  </p>

                  <p className="mt-2 text-green-400 font-bold">
                    {displaySchedule?.subject ||
                      activeRequest.type}
                  </p>

                  <p className="mt-1 text-blue-400">
                    Instructor:{" "}
                    {(activeRequest as any)
                      ?.instructor?.name ||
                      displaySchedule
                        ?.instructor?.name ||
                      `ID ${activeRequest.instructor_id}`}
                  </p>

                  <p className="mt-2 text-sm text-gray-300">
                    {displaySchedule
                      ? `${formatScheduleDaysDisplay(displaySchedule.days)} • ${formatTime(displaySchedule.start_time)} - ${formatTime(displaySchedule.end_time)}`
                      : `${formatScheduleDaysDisplay(activeRequest.days)} • ${formatTime(activeRequest.start_time)} - ${formatTime(activeRequest.end_time)}`}
                  </p>

                </div>

              ) : (
                currentClass ? (
                  <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4">
                    <p className="font-semibold text-blue-300">
                      Current Schedule
                    </p>
                    <p className="mt-2 text-green-400 font-bold">
                      {currentClass.subject}
                    </p>
                    <p className="mt-1 text-sm text-gray-300">
                      {formatScheduleDaysDisplay(currentClass.days)} •{" "}
                      {formatTime(currentClass.start_time)} -{" "}
                      {formatTime(currentClass.end_time)}
                    </p>
                    <p className="mt-1 text-sm text-blue-300">
                      Waiting for manual start
                    </p>
                  </div>
                ) : currentReservation ? (
                  <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4">
                    <p className="mb-2 font-semibold text-cyan-300">
                      Reserved slot (now)
                    </p>
                    <ReservationInfo
                      reservation={currentReservation}
                      compact
                    />
                    <p className="mt-2 text-sm font-medium text-amber-300">
                      Waiting for manual start
                    </p>
                  </div>
                ) : upcomingReservations.length >
                  0 ? (
                  <div className="space-y-2">
                    {upcomingReservations.map(
                      (r) => (
                        <div
                          key={r.id}
                          className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4"
                        >
                          <p className="mb-2 text-sm font-semibold text-cyan-300">
                            {r.reserve_date &&
                            isFutureReserveDate(
                              r.reserve_date
                            )
                              ? "Upcoming reservation"
                              : "Reserved later today"}
                          </p>
                          <ReservationInfo
                            reservation={r}
                            compact
                          />
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-green-500/30 bg-green-500/5 p-4 text-center text-green-400">
                    Room Available
                  </div>
                )

              )}

              {!isActive &&
                currentReservation &&
                upcomingReservations.length >
                  0 && (
                  <div className="space-y-2">
                    {upcomingReservations.map(
                      (r) => (
                        <div
                          key={r.id}
                          className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4"
                        >
                          <p className="mb-2 text-sm font-semibold text-cyan-300">
                            Upcoming reservation
                          </p>
                          <ReservationInfo
                            reservation={r}
                            compact
                          />
                        </div>
                      )
                    )}
                  </div>
                )}
            </div>

            <div className="mt-5 flex flex-col gap-3">

              {!isActive && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openReserveModal(
                      room.name
                    );
                  }}
                  className="cursor-pointer rounded-2xl bg-cyan-700 px-4 py-3 text-sm font-semibold hover:bg-cyan-600 active:scale-[0.99]"
                >
                  Reserve
                </button>
              )}

              {!isActive &&
                currentClass && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();

                      startRoom(
                        room.name,
                        currentClass
                      );
                    }}
                    className="cursor-pointer rounded-2xl bg-green-600 px-4 py-3 text-sm font-semibold hover:bg-green-500 active:scale-[0.99]"
                  >
                    Start Session
                  </button>
                )}

              {!isActive &&
                currentReservation && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartReserved(
                        Number(
                          currentReservation.id
                        )
                      );
                    }}
                    className="cursor-pointer rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500 active:scale-[0.99]"
                  >
                    Start Reserved Session
                  </button>
                )}

              {isActive && (
                <>

                  <button
                    disabled
                    className="rounded-2xl bg-red-700 px-4 py-3 text-sm font-semibold opacity-80"
                  >
                    Session Active
                  </button>

                  {Number(
                    activeRequest?.instructor_id
                  ) ===
                    instructorId && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          handleEndSession(
                            activeRequest?.id
                          );
                        }}
                        className="cursor-pointer rounded-2xl bg-yellow-600 px-4 py-3 text-sm font-semibold hover:bg-yellow-500 active:scale-[0.99]"
                      >
                        End Class
                      </button>
                    )}

                  {activeRequest?.end_time && (
                    <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-3 text-center text-sm text-yellow-300">
                      Time left:{" "}
                      {
                        getRemainingTime(
                          new Date(
                            `${new Date().toDateString()} ${activeRequest.end_time}`
                          ).toISOString()
                        )
                      }
                    </div>
                  )}

                </>
              )}

            </div>

          </div>
        );
      })}

    </div>
  );
}