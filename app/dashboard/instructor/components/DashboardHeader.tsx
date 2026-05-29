import {
  LayoutDashboard,
} from "lucide-react";

import NotificationDropdown from "./NotificationDropdown";
import ProfileDropdown from "./ProfileDropdown";

type Props = {
  loggedInInstructor: string | null;

  showNotif: boolean;
  setShowNotif: React.Dispatch<
    React.SetStateAction<boolean>
  >;

  incomingRequests: any[];

  showProfile: boolean;
  setShowProfile: React.Dispatch<
    React.SetStateAction<boolean>
  >;

  updateRequestStatus: (
    id: number,
    status:
      | "Pending"
      | "Approved"
      | "Rejected"
  ) => void;

  handleLogout: () => void;
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<void>;

  refreshRequests: () => void;
  instructorId?: number | null;
};

export default function DashboardHeader({
  loggedInInstructor,
  showNotif,
  setShowNotif,
  incomingRequests,
  showProfile,
  setShowProfile,
  updateRequestStatus,
  handleLogout,
  onChangePassword,
  refreshRequests,
  instructorId,
}: Props) {
  return (
    <div className="relative z-50 mb-8 flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl md:flex-row md:items-center md:justify-between">

      {/* LEFT */}
      <div className="flex items-center gap-4">

        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10">

          <LayoutDashboard className="text-blue-400" />

        </div>

        <div>
          <h1 className="text-3xl font-bold">
            Instructor Dashboard
          </h1>

          <p className="mt-1 text-gray-400">
            Welcome back,{" "}

            <span className="font-semibold text-blue-400">
              {loggedInInstructor ||
                "Loading..."}
            </span>
          </p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="relative flex items-center gap-3">

        <NotificationDropdown
          showNotif={showNotif}
          setShowNotif={setShowNotif}
          incomingRequests={incomingRequests}
          updateRequestStatus={
            updateRequestStatus
          }
          instructorId={instructorId}
          refreshRequests={
            refreshRequests
          }
        />

        <ProfileDropdown
          showProfile={showProfile}
          setShowProfile={
            setShowProfile
          }
          loggedInInstructor={
            loggedInInstructor
          }
          handleLogout={handleLogout}
          onChangePassword={onChangePassword}
        />

      </div>
    </div>
  );
}