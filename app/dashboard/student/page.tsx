"use client";
import { Request } from "@/app/types/request";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  formatTime,
  getTeachingScheduleConflict,
  isNowWithinSlot,
  parseDayCodes,
  isRequestActiveNow,
  isTodayInDays,
  normalizeRoom,
  timeToMinutes,
} from "@/lib/helpers";
import {
  fetchSchedules,
} from "@/app/services/scheduleService";
import { Student } from "@/app/types/student";
import { Schedule } from "@/app/types/schedule";
import {
  createRequest,
  endSession,
  fetchRequests,
} from "@/app/services/requestService";
import DashboardHeader from "./components/DashboardHeader";
import RoomSelector from "./components/RoomSelector";
import RequestList from "./components/RequestList";
import RoomModal from "./components/RoomModal";
import ReserveModal from "./components/ReserveModal";
import { Instructor } from "@/app/types/instructor";
import { fetchInstructors } from "@/app/services/instructorService";
import { notify } from "@/app/providers/ToastProvider";


export default function StudentDashboard() {


  const router = useRouter();
  const [allInstructors, setAllInstructors] = useState<Instructor[]>([]);
  const [student, setStudent] = useState<Student | null>(null);
  const [selectedRoom, setSelectedRoom] = useState("Room 203");
  const [myRequests, setMyRequests] = useState<Request[]>([]);
  const [allRequests, setAllRequests] = useState<Request[]>([]);
  const [allSchedules, setAllSchedules] = useState<Schedule[]>([]);
  const [showProfile, setShowProfile] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  // 👇 added missing states used by RoomModal
  const [selectedTime, setSelectedTime] = useState({
    days: "",
    start: "",
    end: "",
  });
  const roomSchedules = allSchedules.filter(
    (s) =>
      normalizeRoom(s.room).toLowerCase() ===
      normalizeRoom(selectedRoom).toLowerCase()
  );
  const [selectedInstructor, setSelectedInstructor] = useState<number | null>(null);

  const [showNotif, setShowNotif] =
    useState(false);

  const isRequestRunningNow = (r: Request) => {
    return isRequestActiveNow(r);
  };

  const loadRequests = async () => {
    if (!student) return;

    // 1. MY REQUESTS
    const myData = await fetchRequests(
      `?student_id=${student.student_id}`
    );

    // 2. ALL REQUESTS (GLOBAL ROOM STATE)
    const allData = await fetchRequests();

    setMyRequests(myData.data || []);
    setAllRequests(allData.data || []);
  };

  const loadInstructors = async () => {
    const data = await fetchInstructors();

    console.log("INSTRUCTORS LOADED:", data);

    setAllInstructors(data);
  };


  const loadSchedules = async () => {
    const data = await fetchSchedules();

    setAllSchedules(data.data || []);
  };

  useEffect(() => {
    loadSchedules();
    const interval = setInterval(() => {
      loadSchedules();
    }, 5000);
    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    loadInstructors();
  }, []);

  useEffect(() => {
    if (!student?.student_id) return;

    loadRequests();

    const interval = setInterval(() => {
      loadRequests();
    }, 2000);

    return () => clearInterval(interval);
  }, [student?.student_id]);

  useEffect(() => {
    const token = localStorage.getItem("student_token");

    if (!token) {
      router.replace("/login/student");
      return;
    }

    const storedStudent = localStorage.getItem("student");

    if (storedStudent) {
      try {
        setStudent(JSON.parse(storedStudent));
      } catch (e) {
        console.error("Invalid student JSON");
        localStorage.removeItem("student");
        localStorage.removeItem("student_token");
        router.replace("/login/student");
        return;
      }
    }

    setAuthChecked(true);
  }, []);



  const hasConflict = allRequests.some((r) => {

    const sameRoom =
      normalizeRoom(r.room) === normalizeRoom(selectedRoom);

    const active =
      isRequestRunningNow(r);

    const sameDays =
      r.days.trim().toUpperCase() ===
      selectedTime.days.trim().toUpperCase();

    const sameStart =
      r.start_time === selectedTime.start;

    const sameEnd =
      r.end_time === selectedTime.end;

    return (
      sameRoom &&
      active &&
      sameDays &&
      sameStart &&
      sameEnd
    );
  });

  const canRequest = !hasConflict;

  const handleLogout = () => {
    setIsLoggingOut(true);

    localStorage.removeItem("student_token");
    localStorage.removeItem("student");

    router.replace("/login/student");
  };
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate((p) => p + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);


  const sendRequest = async (type: string) => {
    if (!student) {
      notify("No student logged in", "error");
      return;
    }
    if (hasConflict) {
      notify("Room is already occupied — a session is active", "warning");
      return;
    }
    if (!selectedInstructor) {
      notify("Please select an instructor", "warning");
      return;
    }
    if (type !== "Student Reserve" && !isTodayInDays(selectedTime.days)) {
      notify("Request day must include today", "warning");
      return;
    }

    const requestedDays = parseDayCodes(
      selectedTime.days
    );

    if (
      type !== "Student Reserve" &&
      requestedDays.length > 1
    ) {
      notify(
        "Use only today's day (e.g. F or Friday), not multiple days like MWF",
        "warning"
      );
      return;
    }
    const requestedStart =
      timeToMinutes(selectedTime.start);
    const requestedEnd = timeToMinutes(
      selectedTime.end
    );

    const reservationConflict =
      allRequests.find((r: any) => {
        if (
          normalizeRoom(r.room) !==
          normalizeRoom(selectedRoom)
        ) {
          return false;
        }

        if (
          r.type !==
            "Instructor Reserve" ||
          r.status !== "Approved"
        ) {
          return false;
        }

        const reservedDays = parseDayCodes(
          r.days
        );
        const dayOverlap =
          requestedDays.some((d) =>
            reservedDays.includes(d)
          );
        if (!dayOverlap) {
          return false;
        }

        const reservedStart =
          timeToMinutes(r.start_time);
        const reservedEnd =
          timeToMinutes(r.end_time);

        return (
          requestedStart < reservedEnd &&
          requestedEnd > reservedStart
        );
      });

    if (reservationConflict) {
      const reservedBy =
        (reservationConflict as any)
          ?.instructor?.name ||
        "an instructor";
      notify(
        `Room is reserved by ${reservedBy} at this time slot`,
        "warning"
      );
      return;
    }
    const conflictingSession = allRequests.some((r) => {

      const sameRoom =
        normalizeRoom(r.room) === normalizeRoom(selectedRoom);

      const active =
        isRequestRunningNow(r);

      const sameDays =
        r.days === selectedTime.days;

      const sameTime =
        r.start_time === selectedTime.start &&
        r.end_time === selectedTime.end;

      return sameRoom && active && sameDays && sameTime;
    });

    if (conflictingSession) {
      notify("Room already occupied during this schedule", "warning");
      return;
    }

    if (
      !selectedTime.days ||
      !selectedTime.start ||
      !selectedTime.end
    ) {
      notify("Please complete schedule details", "warning");
      return;
    }

    if (type !== "Student Reserve") {
      const scheduleConflict =
        getTeachingScheduleConflict(
          selectedRoom,
          selectedTime.days,
          selectedTime.start,
          selectedTime.end,
          Number(selectedInstructor),
          allSchedules
        );

      if (scheduleConflict) {
        notify(scheduleConflict, "warning");
        return;
      }
    }

    const instructor = allInstructors.find(
      (i) => i.id === selectedInstructor
    );

    const payload = {
      student_id: student.student_id,
      student_name: student.full_name,

      instructor_id: Number(selectedInstructor),

      room: selectedRoom,

      days: selectedTime.days.trim(),

      start_time: selectedTime.start,

      end_time: selectedTime.end,

      type: type || "Room Request",
    };

    console.log("FINAL PAYLOAD:", payload); // DEBUG

    try {
      const res = await createRequest(payload);

      console.log("API RESULT:", res); // DEBUG

      if (!res.success) {
        notify(res.message || "Failed to send request", "error");
        return;
      }

      notify("Request sent to instructor", "success");

      loadRequests();

      setShowRoomModal(false);

      setSelectedInstructor(null);

      setSelectedTime({
        days: "",
        start: "",
        end: "",
      });
    } catch (err) {
      console.error(err);
      notify("Error sending request", "error");
    }
  };

  const endSessionByStudent = async (
    requestId: number
  ) => {
    if (!student?.student_id) return;

    try {
      const res = await endSession(
        requestId,
        {
          role: "student",
          userId: student.student_id,
        }
      );

      if (!res.success) {
        notify(
          res.message || "Failed to end session",
          "error"
        );
        return;
      }

      notify("Class ended successfully", "success");
      loadRequests();
    } catch (err) {
      console.error(err);
      notify("Failed to end session", "error");
    }
  };

  const activeRoomMap = allSchedules.reduce(
    (acc, schedule) => {
      const room = normalizeRoom(schedule.room);
      const isScheduledNow =
        isTodayInDays(schedule.days) &&
        isNowWithinSlot(
          schedule.start_time,
          schedule.end_time
        );

      if (!acc[room]) {
        acc[room] = { inSession: false };
      }

      if (isScheduledNow && !acc[room].inSession) {
        acc[room] = {
          ...acc[room],
          inSession: false,
          isScheduledNow: true,
          endTime: formatTime(schedule.end_time),
          instructorName:
            schedule.instructor?.name || "Unknown",
        };
      }

      return acc;
    },
    {} as Record<
      string,
      {
        inSession: boolean;
        isScheduledNow?: boolean;
        endTime?: string;
        instructorName?: string;
      }
    >
  );

  allRequests.forEach((request) => {
    if (!isRequestActiveNow(request)) return;

    const room = normalizeRoom(request.room);
    const matchedInstructor = allInstructors.find(
      (inst) => Number(inst.id) === Number(request.instructor_id)
    );

    activeRoomMap[room] = {
      inSession: true,
      isScheduledNow: true,
      endTime: formatTime(request.end_time),
      instructorName:
        request.instructor_name ||
        matchedInstructor?.name ||
        "Unknown",
    };
  });
  if (!authChecked) {
    return (
      <main className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
        <p>Loading dashboard...</p>
      </main>
    );
  }
  if (isLoggingOut) {
    return (
      <main className="min-h-screen bg-gray-950 p-6 text-white">
        <p className="text-gray-400">Logging out...</p>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#030712] p-6 text-white">
      {/* BACKGROUND GLOWS */}
      <div className="pointer-events-none absolute inset-0">

        <div className="absolute left-[-120px] top-[-120px] h-[320px] w-[320px] rounded-full bg-blue-500/10 blur-3xl" />

        <div className="absolute bottom-[-120px] right-[-120px] h-[320px] w-[320px] rounded-full bg-cyan-500/10 blur-3xl" />

      </div>

      <div className="relative z-10">
        <DashboardHeader
          student={student}
          showProfile={showProfile}
          setShowProfile={setShowProfile}
          handleLogout={handleLogout}
          requests={myRequests}
          showNotif={showNotif}
          setShowNotif={setShowNotif}
          refreshRequests={loadRequests}
        />

        <RoomSelector
          selectedRoom={selectedRoom}
          roomStates={activeRoomMap}
          setSelectedRoom={setSelectedRoom}
          openRoomModal={(room) => {
            setSelectedRoom(room);

            setShowRoomModal(true);
          }}
        />

        {/* FIXED PROPS HERE */}


        <RequestList
          requests={myRequests}
          endSessionByStudent={endSessionByStudent}
        />

        {/* FIXED PROPS HERE */}
        {showRoomModal && (
          <RoomModal
            requests={allRequests}
            showRoomModal={showRoomModal}
            setShowRoomModal={setShowRoomModal}
            selectedRoom={selectedRoom}
            selectedRoomSchedules={roomSchedules}
            selectedTime={selectedTime}
            setSelectedTime={setSelectedTime}
            selectedInstructor={selectedInstructor}
            setSelectedInstructor={setSelectedInstructor}
            sendRequest={sendRequest}
            openReserveModal={() => setShowReserveModal(true)}
            allInstructors={allInstructors}
          />
        )}
        {showReserveModal && student && (
          <ReserveModal
            showModal={showReserveModal}
            setShowModal={setShowReserveModal}
            selectedRoomName={selectedRoom}
            studentId={student.student_id}
            studentName={student.full_name}
            allInstructors={allInstructors}
            onReserved={loadRequests}
          />
        )}
      </div>
    </main>
  );
}
