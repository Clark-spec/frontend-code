import { Instructor } from "@/app/types/instructor";

type Props = {
  value: number | null;
  onChange: (id: number | null) => void;
  instructors: Instructor[];
  placeholder?: string;
  className?: string;
  id?: string;
};

const baseClass =
  "form-select w-full cursor-pointer rounded-2xl border border-white/15 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-100 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/25";

export default function InstructorSelect({
  value,
  onChange,
  instructors,
  placeholder = "-- Select Instructor --",
  className = "",
  id,
}: Props) {
  return (
    <select
      id={id}
      value={value ?? ""}
      onChange={(e) => {
        const v = e.target.value;
        onChange(v === "" ? null : Number(v));
      }}
      className={`${baseClass} ${className}`}
    >
      <option value="" className="bg-slate-900 text-slate-400">
        {placeholder}
      </option>
      {instructors.map((i) => (
        <option
          key={i.id}
          value={i.id}
          className="bg-slate-900 text-slate-100"
        >
          {i.name}
        </option>
      ))}
    </select>
  );
}
