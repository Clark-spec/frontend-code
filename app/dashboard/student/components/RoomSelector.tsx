// app/dashboard/student/components/RoomSelector.tsx

import {
  DoorOpen,
  ChevronRight,
} from "lucide-react";

type Props = {
  selectedRoom: string;
  roomStates: Record<
    string,
    {
      inSession: boolean;
      isScheduledNow?: boolean;
      endTime?: string;
      instructorName?: string;
    }
  >;

  setSelectedRoom:
  React.Dispatch<
    React.SetStateAction<string>
  >;

  openRoomModal: (
    room: string
  ) => void;
};

export default function RoomSelector({
  selectedRoom,
  roomStates,
  setSelectedRoom,
  openRoomModal,
}: Props) {
  return (
    <div className="mb-10">

      {/* HEADER */}
      <div className="mb-5 flex items-center gap-3">

        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/10">

          <DoorOpen
            size={20}
            className="text-blue-400"
          />

        </div>

        <div>

          <h2 className="text-2xl font-bold">
            Select Room
          </h2>

          <p className="text-sm text-gray-400">
            Choose a classroom to request access
          </p>

        </div>

      </div>

      {/* ROOM GRID */}
      <div className="grid gap-4 md:grid-cols-3">

        {[
          "Room 201",
          "Room 202",
          "Room 203",
        ].map((room) => {
          const roomState =
            roomStates[room] ?? {
              inSession: false,
            };

          return (
            <button
            key={room}
            onClick={() => {
              setSelectedRoom(room);

              openRoomModal(room);
            }}
            className={`group relative cursor-pointer overflow-hidden rounded-3xl border p-6 text-left active:scale-[0.99] ${selectedRoom === room
                ? "border-blue-500 bg-blue-500/20 shadow-[0_0_25px_rgba(59,130,246,0.35)]"
                : "border-white/10 bg-white/5 hover:border-blue-500/40 hover:bg-white/10"
              }`}
          >

            {/* GLOW */}
            <div className="absolute right-[-30px] top-[-30px] h-28 w-28 rounded-full bg-blue-500/10 blur-3xl group-hover:bg-blue-500/20" />

            {/* CONTENT */}
            <div className="relative z-10">

              <div className="flex items-center justify-between">

                <div>

                  <h3 className="text-xl font-bold">
                    {room}
                  </h3>

                  <p className="mt-2 text-sm text-gray-400">
                    View schedules and request room access
                  </p>

                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-wide ${
                      roomState.inSession
                        ? "bg-red-500/20 text-red-300"
                        : "bg-green-500/20 text-green-300"
                    }`}
                  >
                    {roomState.inSession
                      ? "IN SESSION"
                      : "VACANT"}
                  </span>

                  <ChevronRight className="text-blue-400 group-hover:translate-x-1" />
                </div>

              </div>

              {roomState.inSession &&
                roomState.endTime && (
                  <>
                    <p className="mt-2 text-xs text-red-300">
                      Room currently occupied
                    </p>
                    <p className="mt-1 text-xs text-yellow-300">
                      {roomState.instructorName || "Instructor"} in session
                      until {roomState.endTime}
                    </p>
                  </>
                )}

              {!roomState.inSession &&
                roomState.isScheduledNow &&
                roomState.endTime && (
                  <>
                    <p className="mt-2 text-xs text-blue-300">
                      Scheduled right now
                    </p>
                    <p className="mt-1 text-xs text-cyan-300">
                      {roomState.instructorName || "Instructor"} until{" "}
                      {roomState.endTime}
                    </p>
                  </>
                )}

            </div>

          </button>
          );
        })}

      </div>

    </div>
  );
}