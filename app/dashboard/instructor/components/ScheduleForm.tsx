type Props = {
  form: {
    days: string;
    start_time: string;
    end_time: string;
    subject: string;
    room: string;
    units: string;
  };

  setForm: any;

  saveSchedule: () => void;

  editMode: boolean;

  setEditMode: any;

  setEditId: any;
};

export default function ScheduleForm({
  form,
  setForm,
  saveSchedule,
  editMode,
  setEditMode,
  setEditId,
}: Props) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">

      <div className="mb-6">
        <h2 className="text-2xl font-bold">
          Schedule Manager
        </h2>

        <p className="mt-1 text-gray-400">
          Add and manage your class schedules
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">

        <input
          placeholder="Days (MWF / TTH / S)"
          value={form.days}
          onChange={(e) =>
            setForm({
              ...form,
              days: e.target.value,
            })
          }
          className="rounded-2xl border border-white/10 bg-black/20 p-3 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />

        <input
          type="time"
          value={form.start_time}
          onChange={(e) =>
            setForm({
              ...form,
              start_time: e.target.value,
            })
          }
          className="rounded-2xl border border-white/10 bg-black/20 p-3 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />

        <input
          type="time"
          value={form.end_time}
          onChange={(e) =>
            setForm({
              ...form,
              end_time: e.target.value,
            })
          }
          className="rounded-2xl border border-white/10 bg-black/20 p-3 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />

        <input
          placeholder="Subject"
          value={form.subject}
          onChange={(e) =>
            setForm({
              ...form,
              subject: e.target.value,
            })
          }
          className="rounded-2xl border border-white/10 bg-black/20 p-3 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />

        <input
          placeholder="Room"
          value={form.room}
          onChange={(e) =>
            setForm({
              ...form,
              room: e.target.value,
            })
          }
          className="rounded-2xl border border-white/10 bg-black/20 p-3 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />

        <input
          placeholder="Units"
          value={form.units}
          onChange={(e) =>
            setForm({
              ...form,
              units: e.target.value,
            })
          }
          className="rounded-2xl border border-white/10 bg-black/20 p-3 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />

      </div>

      <div className="mt-5 flex gap-3">

        <button
          onClick={saveSchedule}
          className="rounded-2xl bg-blue-600 cursor-pointer px-5 py-3 font-semibold transition hover:bg-blue-500"
        >
          {editMode
            ? "Update Schedule"
            : "Add Schedule"}
        </button>

        {editMode && (
          <button
            onClick={() => {
              setEditMode(false);

              setEditId(null);

              setForm({
                days: "",
                start_time: "",
                end_time: "",
                subject: "",
                room: "",
                units: "",
              });
            }}
            className="cursor-pointer rounded-2xl bg-gray-700 px-5 py-3 font-semibold hover:bg-gray-600 active:scale-[0.99]"
          >
            Cancel
          </button>
        )}

      </div>
    </div>
  );
}