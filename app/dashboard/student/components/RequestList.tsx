// app/dashboard/student/components/RequestList.tsx

import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  BadgeCheck,
} from "lucide-react";
import {
  formatScheduleDaysDisplay,
  formatTime,
  isRequestActiveNow,
} from "@/lib/helpers";

type Props = {
  requests: any[];
  endSessionByStudent: (
    requestId: number
  ) => void;
};

export default function RequestList({
  requests,
  endSessionByStudent,
}: Props) {
  const isRunningNow = (req: any) => {
    return isRequestActiveNow(req);
  };

  return (
    <div className="mt-10">

      {/* HEADER */}
      <div className="mb-5 flex items-center gap-3">

        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/10">

          <Clock
            size={20}
            className="text-blue-400"
          />

        </div>

        <div>

          <h2 className="text-2xl font-bold">
            Request Status
          </h2>

          <p className="text-sm text-gray-400">
            Monitor your room requests
          </p>

        </div>

      </div>

      {/* EMPTY */}
      {requests.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center backdrop-blur-xl">

          <p className="text-lg font-semibold text-gray-300">
            No requests yet
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Your room requests will appear here
          </p>

        </div>
      ) : (
        <div className="space-y-4">

          {requests.map((req) => {

            const inSession = isRunningNow(req);

            return (
              <div
                key={req.id}
                className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl hover:bg-white/10"
              >

                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                  {/* LEFT */}
                  <div>

                    <h3 className="text-lg font-bold">
                      {req.type}
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      {req.room} • {formatScheduleDaysDisplay(req.days)}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {formatTime(req.start_time)} - {formatTime(req.end_time)}
                    </p>

                  </div>

                  {/* STATUS */}
                  <div>

                    {req.status ===
                      "Pending" && (
                        <div className="flex items-center gap-2 rounded-full bg-yellow-500/15 px-4 py-2 text-sm font-semibold text-yellow-400">

                          <AlertCircle size={16} />

                          Pending

                        </div>
                      )}

                    {req.status ===
                      "Approved" && (
                        <div className="flex items-center gap-2 rounded-full bg-green-500/15 px-4 py-2 text-sm font-semibold text-green-400">

                          <CheckCircle2 size={16} />

                          Approved

                        </div>
                      )}

                    {req.status ===
                      "Rejected" && (
                        <div className="flex items-center gap-2 rounded-full bg-red-500/15 px-4 py-2 text-sm font-semibold text-red-400">

                          <XCircle size={16} />

                          Rejected

                        </div>
                      )}

                    {req.status ===
                      "Completed" && (
                        <div className="flex items-center gap-2 rounded-full bg-blue-500/15 px-4 py-2 text-sm font-semibold text-blue-400">

                          <BadgeCheck size={16} />

                          Completed

                        </div>
                      )}

                  </div>

                </div>

                {/* ACTIVE SESSION */}
                {inSession && (
                  <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4">

                    <p className="font-semibold text-red-400">
                      🔴 IN SESSION
                    </p>

                    <p className="mt-1 text-sm text-red-300">
                      Room currently occupied
                    </p>
                    <p className="mt-1 text-sm text-red-200">
                      {(req.instructor_name || "Instructor")} in session until{" "}
                      {formatTime(req.end_time)}
                    </p>

                    <button
                      onClick={() =>
                        endSessionByStudent(
                          req.id
                        )
                      }
                      className="mt-3 cursor-pointer rounded-xl bg-yellow-600 px-4 py-2 text-sm font-semibold text-white hover:bg-yellow-500 active:scale-[0.99]"
                    >
                      End Class
                    </button>

                  </div>
                )}

              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}