import { Schedule } from "@/app/types/schedule";
import { formatTime } from "@/lib/helpers";

type Props = {
  schedule: Schedule[];

  openEdit: (schedule: Schedule) => void;

  deleteSchedule: (id: number) => void;
};

export default function ScheduleTable({
  schedule,
  openEdit,
  deleteSchedule,
}: Props) {
  return (
    <div className="mt-6 overflow-visible rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl">

      <div className="border-b border-white/10 p-5">
        <h2 className="text-2xl font-bold">
          My Schedules
        </h2>

        <p className="mt-1 text-gray-400">
          Your active classroom schedules
        </p>
      </div>

      <div className="overflow-x-auto">

        <table className="w-full text-center text-sm">

          <thead className="bg-white/5 text-gray-400">

            <tr>
              <th className="p-4">Days</th>
              <th className="p-4">Time</th>
              <th className="p-4">Subject</th>
              <th className="p-4">Room</th>
              <th className="p-4">Units</th>
              <th className="p-4">Action</th>
            </tr>

          </thead>

          <tbody>

            {schedule.map((s) => (
              <tr
                key={s.id}
                className="border-t border-white/5 transition hover:bg-white/5"
              >

                <td className="p-4 font-medium">
                  {s.days}
                </td>

                <td className="p-4 text-gray-300">
                  {formatTime(s.start_time)} -{" "}
                  {formatTime(s.end_time)}
                </td>

                <td className="p-4 font-semibold text-green-400">
                  {s.subject}
                </td>

                <td className="p-4">
                  {s.room}
                </td>

                <td className="p-4">
                  {s.units}
                </td>

                <td className="p-4">

                  <div className="flex justify-center gap-2">

                    <button
                      onClick={() =>
                        openEdit(s)
                      }
                      className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-500 active:scale-[0.99]"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        deleteSchedule(s.id)
                      }
                      className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-500 active:scale-[0.99]"
                    >
                      Delete
                    </button>

                  </div>

                </td>
              </tr>
            ))}

          </tbody>
        </table>

      </div>
    </div>
  );
}