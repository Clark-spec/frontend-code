// app/dashboard/student/components/DashboardHeader.tsx

import NotificationDropdown from "./NotificationDropdown";
import ProfileDropdown from "./ProfileDropdown";

type Props = {
  showProfile: boolean;

  setShowProfile: React.Dispatch<
    React.SetStateAction<boolean>
  >;

  student: any;

  handleLogout: () => void;

  requests: any[];

  showNotif: boolean;

  setShowNotif: React.Dispatch<
    React.SetStateAction<boolean>
  >;

  refreshRequests: () => void;
};

export default function DashboardHeader({
  showProfile,
  setShowProfile,
  student,
  handleLogout,
  requests,
  showNotif,
  setShowNotif,
  refreshRequests,
}: Props) {
  return (
    <div className="relative z-50 mb-8 flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl md:flex-row md:items-center md:justify-between">

      {/* LEFT */}
      <div>

        <h1 className="text-3xl font-black tracking-tight">
          Student Dashboard
        </h1>

        <p className="mt-1 text-gray-400">
          Manage classroom requests and notifications
        </p>

      </div>

      {/* RIGHT */}
      <div className="relative flex items-center gap-3">

        <NotificationDropdown
          requests={requests}
          showNotif={showNotif}
          setShowNotif={setShowNotif}
          studentId={student?.student_id}
          refreshRequests={refreshRequests}
        />

        <ProfileDropdown
          showProfile={showProfile}
          setShowProfile={setShowProfile}
          student={student}
          handleLogout={handleLogout}
        />

      </div>

    </div>
  );
}