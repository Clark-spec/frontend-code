import { Request } from "@/app/types/request";
import {
  formatReserveDateDisplay,
  formatScheduleDaysDisplay,
  formatTime,
  getReserveParty,
  getReservePurpose,
} from "@/lib/helpers";

type Props = {
  reservation: Request;
  compact?: boolean;
};

export default function ReservationInfo({
  reservation: r,
  compact = false,
}: Props) {
  const purpose = getReservePurpose(r);
  const instructorName =
    r.instructor?.name ||
    r.instructor_name ||
    "Unknown Instructor";
  const isStudentReserve = r.type === "Student Reserve";
  const party = getReserveParty(r);
  const textSm = compact ? "text-sm" : "text-base";
  const textXs = compact ? "text-xs" : "text-sm";
  const dateLabel = formatReserveDateDisplay(
    r.reserve_date
  );

  return (
    <div className={compact ? "space-y-1.5" : "space-y-2"}>
      {isStudentReserve ? (
        <>
          <p className={`text-slate-200 ${textSm}`}>
            <span className="text-slate-400">Student:</span>{" "}
            <span className="font-medium">{party.name}</span>
          </p>
          <p className={`text-slate-200 ${textSm}`}>
            <span className="text-slate-400">Instructor:</span>{" "}
            <span className="font-medium text-cyan-100">
              {instructorName}
            </span>
          </p>
        </>
      ) : (
        <p className={`text-slate-200 ${textSm}`}>
          <span className="text-slate-400">Instructor:</span>{" "}
          <span className="font-medium text-cyan-100">
            {instructorName}
          </span>
        </p>
      )}

      {dateLabel ? (
        <p className={`text-slate-200 ${textSm}`}>
          <span className="text-slate-400">Date:</span>{" "}
          <span className="font-medium">{dateLabel}</span>
        </p>
      ) : null}

      <p className={`text-slate-300 ${textXs}`}>
        {formatScheduleDaysDisplay(r.days)} •{" "}
        {formatTime(r.start_time)} – {formatTime(r.end_time)}
      </p>

      {purpose ? (
        <p
          className={`rounded-xl border border-cyan-500/15 bg-cyan-500/5 px-3 py-2 text-cyan-50 ${textXs}`}
        >
          <span className="font-semibold text-cyan-300">
            Purpose:{" "}
          </span>
          {purpose}
        </p>
      ) : null}
    </div>
  );
}
