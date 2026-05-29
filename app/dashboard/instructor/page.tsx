// app/dashboard/instructor/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  fetchRequests as fetchRequestsService
} from "@/app/services/requestService";
import DashboardHeader from "./components/DashboardHeader";
import ScheduleForm from "./components/ScheduleForm";
import ScheduleTable from "./components/ScheduleTable";
import RoomCards from "./components/RoomCards";
import RoomModal from "./components/RoomModal";
import ReserveModal from "./components/ReserveModal";
import {
  fetchSchedules as fetchSchedulesService,
} from "@/app/services/scheduleService";

import {
  startSession,
  updateRequest,
} from "@/app/services/requestService";
import { changeInstructorPassword } from "@/app/services/authService";

import {
  createSchedule,
  updateSchedule,
  deleteSchedule as deleteScheduleService,
} from "@/app/services/scheduleService";
import { Schedule } from "@/app/types/schedule";
import { Request } from "@/app/types/request";
import {
  Room,
  RoomStatus,
} from "@/app/types/room";
import {
  isNowWithinSlot,
  isRequestActiveNow,
  parseDayCodes,
  sortDayCodes,
  isTodayInDays,
  normalizeRoom,
} from "@/lib/helpers";
import { notify } from "@/app/providers/ToastProvider";
export default function InstructorDashboard() {
  const router = useRouter();

  const [incomingRequests, setIncomingRequests] =
    useState<Request[]>([]);
  const [allRequests, setAllRequests] =
    useState<Request[]>([]);

  const [showNotif, setShowNotif] =
    useState(false);

  const [showProfile, setShowProfile] =
    useState(false);

  const [loggedInInstructor, setLoggedInInstructor] =
    useState<string | null>(null);
  const [loggedInInstructorId, setLoggedInInstructorId] =
    useState<number | null>(null);

  const [schedule, setSchedule] = useState<
    Schedule[]
  >([]);

  const [allSchedules, setAllSchedules] =
    useState<Schedule[]>([]);

  const [editMode, setEditMode] =
    useState(false);

  const [editId, setEditId] = useState<
    number | null
  >(null);

  const startRoom = async (
    roomName: string,
    schedule: Schedule
  ) => {
    try {

      const data = await startSession(
        schedule.id,
        "schedule"
      );

      if (!data.success) {
        notify(data.message || "Could not start session", "error");
        return;
      }

      setRooms((prev) =>
        prev.map((r) =>
          r.name === roomName
            ? {
              ...r,
              status: "Occupied",
              activeRequestId: schedule.id,
              endDate: new Date(
                `${new Date().toDateString()} ${schedule.end_time}`
              ).toISOString(),
            }
            : r
        )
      );

      fetchRequests();

    } catch (err) {
      console.error(err);
      notify("Failed to start session", "error");
    }
  };

  const [form, setForm] = useState({
    days: "",
    start_time: "",
    end_time: "",
    subject: "",
    room: "",
    units: "",
  });

  const [rooms, setRooms] = useState<Room[]>([
    { name: "Room 201", status: "Vacant" },
    { name: "Room 202", status: "Vacant" },
    { name: "Room 203", status: "Vacant" },
    { name: "Room 204", status: "Vacant" },
  ]);

  const [selectedRoomSchedules, setSelectedRoomSchedules] =
    useState<Schedule[]>([]);

  const [selectedRoomName, setSelectedRoomName] =
    useState("");

  const [showModal, setShowModal] =
    useState(false);
  const [showReserveModal, setShowReserveModal] =
    useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();

      setRooms((prev) =>
        prev.map((room) => {
          if (room.status !== "Occupied" || !room.endDate) return room;

          const end = new Date(room.endDate);

          if (now >= end) {
            return {
              ...room,
              status: "Vacant",
              activeRequestId: undefined,
              endDate: undefined,
            };
          }

          return room;
        })
      );
    }, 10000); // every 10 sec

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const token =
      localStorage.getItem("instructor_token");

    const instructor =
      localStorage.getItem("instructor");

    if (!token || !instructor) {
      router.replace("/login/instructor");
      return;
    }

    try {
      const parsed = JSON.parse(instructor);

      if (!parsed || !parsed.id) {
        localStorage.removeItem(
          "instructor_token"
        );

        localStorage.removeItem(
          "instructor"
        );

        router.replace("/login/instructor");
      } else {
        setLoggedInInstructor(
          parsed.name || parsed.username
        );
        setLoggedInInstructorId(Number(parsed.id));
      }
    } catch {
      router.replace("/login/instructor");
    }
  }, [router]);

  const fetchSchedules = async () => {
    const instructor = JSON.parse(
      localStorage.getItem("instructor") || "{}"
    );

    const data = await fetchSchedulesService(
      instructor.id
    );

    setSchedule(data.data || []);
  };

  const fetchAllSchedules = async () => {
    const data = await fetchSchedulesService();

    setAllSchedules(data.data || []);
  };
  const fetchRequests = async () => {
    const instructor = JSON.parse(
      localStorage.getItem("instructor") || "{}"
    );

    const ownData = await fetchRequestsService(
      `?instructor_id=${instructor.id}`
    );

    const allData = await fetchRequestsService();

    const ownRequests = ownData.data || [];
    const allRequests = allData.data || [];
    setAllRequests(allRequests);

    setIncomingRequests(
      ownRequests.filter(
        (r: any) =>
          Number(r.instructor_id) === Number(instructor.id)
      )
    );

    setRooms((prev) =>
      prev.map((room) => {
        const activeRequest = allRequests.find((r: any) => {
          const sameRoom =
            normalizeRoom(r.room) === normalizeRoom(room.name);

          const isRunning =
            isRequestActiveNow(r);

          return sameRoom && isRunning;
        });

        if (!activeRequest) {
          return {
            ...room,
            status: "Vacant",
            activeRequestId: undefined,
            endDate: undefined,
          };
        }

        const endDate = new Date(
          `${new Date().toDateString()} ${activeRequest.end_time}`
        );

        return {
          ...room,
          status: "Occupied",
          activeRequestId: activeRequest.id,
          endDate: endDate.toISOString(),
        };
      })
    );
  };


  useEffect(() => {
    fetchSchedules();
    fetchAllSchedules();
    fetchRequests();

    const requestsInterval = setInterval(() => {
      fetchRequests();
    }, 2000);

    const schedulesInterval = setInterval(() => {
      fetchSchedules();
      fetchAllSchedules();
    }, 5000);

    return () => {
      clearInterval(requestsInterval);
      clearInterval(schedulesInterval);
    };
  }, []);


  const saveSchedule = async () => {
    const inputRoom = normalizeRoom(form.room);

    const instructor = JSON.parse(
      localStorage.getItem("instructor") || "{}"
    );

    const toMinutes = (t: string) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };

    const newDays = sortDayCodes(
      parseDayCodes(form.days)
    ).join(",");
    const newStart = toMinutes(form.start_time);
    const newEnd = toMinutes(form.end_time);

    const duplicate = allSchedules.some((s) => {
      if (editMode && editId && s.id === editId) return false;
      const scheduleInstructorId =
        s.instructor_id ?? s.instructor?.id;
      if (
        Number(scheduleInstructorId) !==
        Number(instructor.id)
      ) {
        return false;
      }
      if (
        normalizeRoom(s.room).toLowerCase() !==
        inputRoom.toLowerCase()
      ) {
        return false;
      }

      const oldDays = sortDayCodes(
        parseDayCodes(s.days)
      ).join(",");
      return (
        oldDays === newDays &&
        s.start_time === form.start_time &&
        s.end_time === form.end_time &&
        s.subject.trim().toLowerCase() ===
          form.subject.trim().toLowerCase()
      );
    });

    if (duplicate) {
      notify("This schedule already exists", "warning");
      return;
    }

    const hasConflict = allSchedules.some((s) => {
      if (editMode && editId && s.id === editId) return false;

      if (
        normalizeRoom(s.room).toLowerCase() !==
        inputRoom.toLowerCase()
      ) {
        return false;
      }

      const oldStart = toMinutes(s.start_time);
      const oldEnd = toMinutes(s.end_time);
      const oldDays = parseDayCodes(s.days);
      const dayOverlap = newDays
        .split(",")
        .some((d) => oldDays.includes(d));

      return dayOverlap && newStart < oldEnd && newEnd > oldStart;
    });

    if (hasConflict) {
      notify("Schedule conflict detected", "warning");
      return;
    }

    const payload = {
      instructor_id: instructor.id,
      ...form,
      room: inputRoom,
    };

    try {

      let data;

      if (editMode && editId) {

        data = await updateSchedule(
          editId,
          payload
        );

      } else {

        data = await createSchedule(
          payload
        );

      }

      if (!data.success) {
        notify(data.message || "Save failed", "error");
        return;
      }

      fetchSchedules();
      fetchAllSchedules();

      setForm({
        days: "",
        start_time: "",
        end_time: "",
        subject: "",
        room: "",
        units: "",
      });

      setEditMode(false);
      setEditId(null);

    } catch (err) {
      console.error("SAVE ERROR:", err);
      notify("Failed to save schedule", "error");
    }
  };

  const deleteSchedule = async (
    id: number
  ) => {
    await deleteScheduleService(id);

    fetchSchedules();
    fetchAllSchedules();
  };

  const openEdit = (s: Schedule) => {
    setForm({
      days: s.days,
      start_time: s.start_time,
      end_time: s.end_time,
      subject: s.subject,
      room: s.room,
      units: s.units,
    });

    setEditMode(true);
    setEditId(s.id);
  };

  const updateRoomStatus = (
    roomName: string,
    status: RoomStatus
  ) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.name === roomName
          ? { ...r, status }
          : r
      )
    );
  };

  const getRoomSchedule = (
    roomName: string
  ) =>
    allSchedules.filter(
      (s) =>
        normalizeRoom(s.room).toLowerCase() ===
        normalizeRoom(roomName).toLowerCase()
    );

  const openRoom = (roomName: string) => {
    const filtered =
      allSchedules.filter(
        (s) =>
          normalizeRoom(
            s.room
          ).toLowerCase() ===
          normalizeRoom(
            roomName
          ).toLowerCase()
      );

    setSelectedRoomSchedules(filtered);

    setSelectedRoomName(roomName);

    setShowModal(true);
  };

  const openReserveModal = (roomName: string) => {
    setSelectedRoomName(roomName);
    setShowReserveModal(true);
  };

  const handleLogout = () => {
    localStorage.removeItem(
      "instructor_token"
    );

    localStorage.removeItem(
      "instructor"
    );

    router.replace("/login/instructor");
  };

  const handleChangePassword = async (
    currentPassword: string,
    newPassword: string
  ) => {
    const res =
      await changeInstructorPassword({
        current_password:
          currentPassword,
        new_password: newPassword,
      });

    if (!res?.success) {
      notify(
        res?.message || "Failed to update password",
        "error"
      );
      return;
    }

    notify("Password updated successfully", "success");
  };

  const updateRequestStatus = async (
    id: number,
    status: "Pending" | "Approved" | "Rejected"
  ) => {
    await updateRequest(id, {
      status,
    });

    /*
    |--------------------------------------------------------------------------
    | UPDATE ROOM STATUS AUTOMATICALLY
    |--------------------------------------------------------------------------
    */

    const targetRequest = incomingRequests.find(
      (r) => r.id === id
    );

    if (targetRequest) {
      setRooms((prev) =>
        prev.map((room) => {
          if (
            normalizeRoom(room.name) !==
            normalizeRoom(targetRequest.room)
          ) {
            return room;
          }

          if (status === "Approved") {
            const isActiveNow =
              isTodayInDays(
                targetRequest.days
              ) &&
              isNowWithinSlot(
                targetRequest.start_time,
                targetRequest.end_time
              );

            return {
              ...room,
              status: isActiveNow
                ? "Occupied"
                : "Vacant",
              activeRequestId:
                isActiveNow
                  ? id
                  : undefined,
            };
          }

          if (status === "Rejected") {
            return {
              ...room,
              status: "Vacant",
              activeRequestId: undefined,
            };
          }

          return room;
        })
      );
    }

    fetchRequests();
  };
  return (
    <main className="relative min-h-screen bg-[#030712] p-6 text-white">

      {/* Background Glow */}
      <div className="pointer-events-none absolute inset-0">

        <div className="absolute left-[-120px] top-[-120px] h-[320px] w-[320px] rounded-full bg-blue-500/10 blur-3xl" />

        <div className="absolute bottom-[-120px] right-[-120px] h-[320px] w-[320px] rounded-full bg-cyan-500/10 blur-3xl" />

      </div>

      <div className="relative z-10">

        <DashboardHeader
          loggedInInstructor={loggedInInstructor}
          instructorId={loggedInInstructorId}
          showNotif={showNotif}
          setShowNotif={setShowNotif}
          incomingRequests={incomingRequests}
          showProfile={showProfile}
          setShowProfile={setShowProfile}
          updateRequestStatus={updateRequestStatus}
          handleLogout={handleLogout}
          onChangePassword={handleChangePassword}
          refreshRequests={fetchRequests}
        />

        <ScheduleForm
          form={form}
          setForm={setForm}
          saveSchedule={saveSchedule}
          editMode={editMode}
          setEditMode={setEditMode}
          setEditId={setEditId}
        />

        <ScheduleTable
          schedule={schedule}
          openEdit={openEdit}
          deleteSchedule={deleteSchedule}
        />

        <RoomCards
          rooms={rooms}
          activeRequests={allRequests}
          getRoomSchedule={getRoomSchedule}
          updateRoomStatus={updateRoomStatus}
          openRoom={openRoom}
          openReserveModal={openReserveModal}
          startRoom={startRoom}
        />

        <RoomModal
          showModal={showModal}
          setShowModal={setShowModal}
          selectedRoomName={selectedRoomName}
          selectedRoomSchedules={selectedRoomSchedules}
          activeRequests={allRequests}
        />

        <ReserveModal
          showModal={showReserveModal}
          setShowModal={setShowReserveModal}
          selectedRoomName={selectedRoomName}
          instructorId={loggedInInstructorId}
          onReserved={fetchRequests}
        />
      </div>
    </main>
  );
}
