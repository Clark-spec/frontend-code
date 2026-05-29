// lib/helpers.ts

const INSTRUCTOR_RESERVE_DEFAULT = "Instructor Reservation";

/** Purpose / note text for reserve requests */
export function getReservePurpose(r: {
  type?: string;
  message?: string;
  student_name?: string;
}): string {
  if (r.message?.trim()) return r.message.trim();

  const note = r.student_name?.trim() || "";

  if (r.type === "Instructor Reserve") {
    if (note && note !== INSTRUCTOR_RESERVE_DEFAULT) return note;
    return "";
  }

  if (r.type === "Student Reserve" && note) {
    return note;
  }

  return "";
}

/** Who created the reservation */
export function getReserveParty(r: {
  type?: string;
  student_name?: string;
  student_id?: string;
  instructor?: { name?: string };
  instructor_name?: string;
}): { label: string; name: string } {
  if (r.type === "Student Reserve") {
    const purpose = getReservePurpose(r);
    const name =
      r.student_id && r.student_name && purpose !== r.student_name
        ? purpose
        : r.student_name || "Student";
    return { label: "Student", name };
  }

  return {
    label: "Instructor",
    name:
      r.instructor?.name ||
      r.instructor_name ||
      "Unknown Instructor",
  };
}

export const normalizeRoom = (
  room: string
) => {
  if (!room) return "";

  const cleaned = room.trim();

  if (
    cleaned
      .toLowerCase()
      .startsWith("room")
  ) {
    return (
      "Room " +
      cleaned
        .replace(/room/i, "")
        .trim()
    );
  }

  return `Room ${cleaned}`;
};

export const formatTime = (
  time: string
) => {
  if (!time) return "";

  const [hours, minutes] =
    time.split(":");

  const date = new Date();

  date.setHours(Number(hours));
  date.setMinutes(Number(minutes));

  return date.toLocaleTimeString(
    "en-US",
    {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }
  );
};

const DAY_FULL_NAMES: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

const COMPACT_DAY_PATTERNS: Record<string, string> = {
  "Mon,Wed,Fri": "MWF",
  "Tue,Thu": "TTH",
  "Mon,Tue,Wed,Thu,Fri": "MTWTF",
  "Mon,Tue,Wed,Thu,Fri,Sat": "MTWTFS",
};

const WEEKDAY_ORDER = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

export const sortDayCodes = (codes: string[]) =>
  [...codes].sort(
    (a, b) =>
      WEEKDAY_ORDER.indexOf(a) -
      WEEKDAY_ORDER.indexOf(b)
  );

export const daySetsEqual = (
  a: string[],
  b: string[]
) => {
  if (a.length !== b.length) return false;
  const left = sortDayCodes(a).join(",");
  const right = sortDayCodes(b).join(",");
  return left === right;
};

/** Display/storage label: F → Friday, MWF stays MWF */
export const formatDaysLabel = (
  days: string
) => {
  const codes = parseDayCodes(days);
  if (!codes.length) {
    return (days || "").trim();
  }

  if (codes.length === 1) {
    return (
      DAY_FULL_NAMES[codes[0]] || codes[0]
    );
  }

  const sorted = sortDayCodes(codes);
  const compact =
    COMPACT_DAY_PATTERNS[sorted.join(",")];
  if (compact) return compact;

  return sorted.join(", ");
};

/** Prefer instructor schedule pattern (MWF) for live session display */
export const formatScheduleDaysDisplay = (
  days: string
) => formatDaysLabel(days);

/** Single day code from <input type="date"> (local calendar, no UTC shift) */
export const dateToReserveDayCode = (
  dateValue: string
) => {
  if (!dateValue) return "";

  const parts = dateValue.split("-");
  if (parts.length !== 3) return "";

  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!y || !m || !d) return "";

  const date = new Date(y, m - 1, d);
  const map = ["SU", "M", "T", "W", "TH", "F", "S"];

  return map[date.getDay()] ?? "";
};

export const resolveReserveDaysForDate = (
  dateValue: string
) => {
  const code = dateToReserveDayCode(dateValue);
  if (!code) return null;

  return formatDaysLabel(code);
};

export const getTodayDateString = () => {
  const n = new Date();
  const y = n.getFullYear();
  const m = String(n.getMonth() + 1).padStart(2, "0");
  const d = String(n.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const parseReserveDate = (
  dateStr: string
) => {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return null;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

export const formatReserveDateDisplay = (
  dateStr?: string | null
) => {
  if (!dateStr) return null;
  const parsed = parseReserveDate(dateStr);
  if (!parsed) return null;

  return parsed.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

export const reservationMatchesToday = (r: {
  reserve_date?: string | null;
  days?: string;
}) => {
  if (r.reserve_date) {
    return r.reserve_date === getTodayDateString();
  }
  return isTodayInDays(r.days || "");
};

export const isFutureReserveDate = (
  dateStr: string
) => {
  const parsed = parseReserveDate(dateStr);
  const today = parseReserveDate(getTodayDateString());
  if (!parsed || !today) return false;
  return parsed.getTime() > today.getTime();
};

export const isReservationType = (type?: string) =>
  type === "Instructor Reserve" ||
  type === "Student Reserve";

export const normalizeTimeValue = (
  time: string
) => {
  const [h = "0", m = "0"] = (
    time || "00:00"
  ).split(":");
  return `${String(Number(h)).padStart(2, "0")}:${String(Number(m)).padStart(2, "0")}`;
};

export const timesOverlap = (
  startA: string,
  endA: string,
  startB: string,
  endB: string
) => {
  const aStart = timeToMinutes(
    normalizeTimeValue(startA)
  );
  const aEnd = timeToMinutes(
    normalizeTimeValue(endA)
  );
  const bStart = timeToMinutes(
    normalizeTimeValue(startB)
  );
  const bEnd = timeToMinutes(
    normalizeTimeValue(endB)
  );
  return aStart < bEnd && bStart < aEnd;
};

/** Request slot fully inside instructor schedule (not just overlapping) */
export const isRequestWithinScheduleSlot = (
  requestStart: string,
  requestEnd: string,
  scheduleStart: string,
  scheduleEnd: string
) => {
  const rs = timeToMinutes(
    normalizeTimeValue(requestStart)
  );
  const re = timeToMinutes(
    normalizeTimeValue(requestEnd)
  );
  const ss = timeToMinutes(
    normalizeTimeValue(scheduleStart)
  );
  const se = timeToMinutes(
    normalizeTimeValue(scheduleEnd)
  );

  return rs >= ss && re <= se && rs < re;
};

/** Request days ⊆ instructor schedule + times fully inside class slot */
export const isCompatibleWithInstructorSchedule = (
  request: {
    days: string;
    start_time: string;
    end_time: string;
    instructor_id?: number | string;
    room?: string;
  },
  schedule: {
    days: string;
    start_time: string;
    end_time: string;
    instructor_id?: number | string;
    instructor?: { id?: number };
    room?: string;
  }
) => {
  const requestInstructor = Number(
    request.instructor_id
  );
  const scheduleInstructor = Number(
    schedule.instructor_id ??
      schedule.instructor?.id
  );

  if (
    !requestInstructor ||
    requestInstructor !== scheduleInstructor
  ) {
    return false;
  }

  if (
    request.room &&
    schedule.room &&
    normalizeRoom(request.room).toLowerCase() !==
      normalizeRoom(schedule.room).toLowerCase()
  ) {
    return false;
  }

  const requestDays = parseDayCodes(request.days);
  const scheduleDays = parseDayCodes(schedule.days);

  const daysAreSubset = requestDays.every((d) =>
    scheduleDays.includes(d)
  );
  if (!daysAreSubset || requestDays.length === 0) {
    return false;
  }

  return isRequestWithinScheduleSlot(
    request.start_time,
    request.end_time,
    schedule.start_time,
    schedule.end_time
  );
};

export const findCompatibleInstructorSchedule = <
  T extends {
    room: string;
    days: string;
    start_time: string;
    end_time: string;
    instructor_id?: number;
    instructor?: { id?: number };
  }
>(
  room: string,
  days: string,
  startTime: string,
  endTime: string,
  instructorId: number,
  schedules: T[]
): T | undefined =>
  schedules.find((schedule) =>
    isCompatibleWithInstructorSchedule(
      {
        days,
        start_time: startTime,
        end_time: endTime,
        instructor_id: instructorId,
        room,
      },
      schedule
    )
  );

/** Stored on create: instructor pattern (MWF) when matched, else single day label (Friday) */
export const resolveStoredRequestDays = (
  room: string,
  days: string,
  startTime: string,
  endTime: string,
  instructorId: number,
  schedules: Array<{
    room: string;
    days: string;
    start_time: string;
    end_time: string;
    instructor_id?: number;
    instructor?: { id?: number };
  }>
) => {
  const matched = findCompatibleInstructorSchedule(
    room,
    days,
    startTime,
    endTime,
    instructorId,
    schedules
  );

  if (matched) {
    return matched.days.trim();
  }

  return formatDaysLabel(days.trim());
};

/** Block overlaps unless request fits the selected instructor's teaching schedule */
export const getTeachingScheduleConflict = (
  room: string,
  days: string,
  startTime: string,
  endTime: string,
  instructorId: number,
  schedules: Array<{
    room: string;
    days: string;
    start_time: string;
    end_time: string;
    subject?: string;
    instructor_id?: number;
    instructor?: { id?: number };
  }>
): string | null => {
  const roomKey =
    normalizeRoom(room).toLowerCase();
  const requestDays = parseDayCodes(days);

  let overlapsSelectedInstructor = false;
  let compatibleWithSelected = false;

  for (const schedule of schedules) {
    if (
      normalizeRoom(schedule.room).toLowerCase() !==
      roomKey
    ) {
      continue;
    }

    const scheduleDays = parseDayCodes(
      schedule.days
    );
    const dayOverlap = requestDays.some((d) =>
      scheduleDays.includes(d)
    );
    if (!dayOverlap) continue;

    if (
      !timesOverlap(
        startTime,
        endTime,
        schedule.start_time,
        schedule.end_time
      )
    ) {
      continue;
    }

    const scheduleInstructorId = Number(
      schedule.instructor_id ??
        schedule.instructor?.id
    );

    if (scheduleInstructorId !== instructorId) {
      const subject =
        schedule.subject?.trim() || "class";
      const label = formatDaysLabel(schedule.days);
      const slot = `${formatTime(schedule.start_time)} – ${formatTime(schedule.end_time)}`;
      return `Schedule conflict with ${subject} (${label}, ${slot}). Choose another room or time slot.`;
    }

    overlapsSelectedInstructor = true;

    if (
      isCompatibleWithInstructorSchedule(
        {
          days,
          start_time: startTime,
          end_time: endTime,
          instructor_id: instructorId,
          room,
        },
        schedule
      )
    ) {
      compatibleWithSelected = true;
    }
  }

  if (
    overlapsSelectedInstructor &&
    !compatibleWithSelected
  ) {
    return `Schedule conflict: your time must be fully inside the instructor's class (e.g. 10:00 AM – 11:00 AM within 9:30 AM – 11:00 AM).`;
  }

  return null;
};

const FULL_DAY_TO_SHORT: Record<string, string> = {
  MONDAY: "Mon",
  TUESDAY: "Tue",
  WEDNESDAY: "Wed",
  THURSDAY: "Thu",
  FRIDAY: "Fri",
  SATURDAY: "Sat",
  SUNDAY: "Sun",
};

export const parseDayCodes = (
  days: string
) => {
  const trimmed = (days || "").trim();
  if (!trimmed) return [];

  const upper = trimmed.toUpperCase();
  if (FULL_DAY_TO_SHORT[upper]) {
    return [FULL_DAY_TO_SHORT[upper]];
  }

  const commaParts = trimmed
    .split(",")
    .map((p) => p.trim().toUpperCase())
    .filter(Boolean);

  if (commaParts.length > 1) {
    const fromNames = commaParts
      .map((p) => FULL_DAY_TO_SHORT[p])
      .filter(Boolean) as string[];

    if (fromNames.length === commaParts.length) {
      return [...new Set(fromNames)];
    }
  }

  const normalized = upper.replace(/\s+/g, "");

  const result: string[] = [];
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i];
    const next = normalized[i + 1];

    if (char === "T" && next === "H") {
      result.push("Thu");
      i++;
      continue;
    }

    if (char === "S" && next === "U") {
      result.push("Sun");
      i++;
      continue;
    }

    if (char === "M") result.push("Mon");
    else if (char === "T") result.push("Tue");
    else if (char === "W") result.push("Wed");
    else if (char === "F") result.push("Fri");
    else if (char === "S") result.push("Sat");
  }

  return result;
};

export const getTodayShort = () =>
  ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()];

export const isTodayInDays = (
  days: string
) => {
  return parseDayCodes(days).includes(
    getTodayShort()
  );
};

export const timeToMinutes = (
  time: string
) => {
  const [h = "0", m = "0"] = (
    time || "00:00"
  ).split(":");
  return Number(h) * 60 + Number(m);
};

export const isNowWithinSlot = (
  start: string,
  end: string
) => {
  const now = new Date();
  const nowMinutes =
    now.getHours() * 60 + now.getMinutes();
  const startMinutes = timeToMinutes(start);
  const endMinutes = timeToMinutes(end);
  return (
    nowMinutes >= startMinutes &&
    nowMinutes < endMinutes
  );
};

export const isRequestActiveNow = (
  request: {
    status?: string;
    session_started?: number | boolean;
    days?: string;
    start_time?: string;
    end_time?: string;
  }
) => {
  if (request.status !== "Approved") {
    return false;
  }

  if (
    !request.days ||
    !request.start_time ||
    !request.end_time
  ) {
    return false;
  }

  const bySchedule = isTodayInDays(
    request.days
  ) &&
    isNowWithinSlot(
      request.start_time,
      request.end_time
    );

  const started =
    Number(request.session_started) === 1 ||
    request.session_started === true;

  // Auto-expire live sessions after end_time even if session_started stays true.
  const todayIncluded = isTodayInDays(request.days);
  const nowMinutes =
    new Date().getHours() * 60 + new Date().getMinutes();
  const endMinutes = timeToMinutes(request.end_time);
  const notPastEnd = nowMinutes < endMinutes;

  if (!todayIncluded || !notPastEnd) {
    return false;
  }

  // Treat approved+active-time as live even if session_started is delayed.
  return bySchedule || started;
};