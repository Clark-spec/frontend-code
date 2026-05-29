import {
  KeyRound,
  LogOut,
  UserCircle2,
} from "lucide-react";
import { useRef, useState } from "react";
import useOutsideClick from "@/app/hooks/useOutsideClick";
import { notify } from "@/app/providers/ToastProvider";
type Props = {
  showProfile: boolean;

  setShowProfile: React.Dispatch<
    React.SetStateAction<boolean>
  >;

  loggedInInstructor: string | null;

  handleLogout: () => void;
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<void>;
};

export default function ProfileDropdown({
  showProfile,
  setShowProfile,
  loggedInInstructor,
  handleLogout,
  onChangePassword,
}: Props) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [showChangePassword, setShowChangePassword] =
    useState(false);
  const [currentPassword, setCurrentPassword] =
    useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] =
    useState("");
  const [isSavingPassword, setIsSavingPassword] =
    useState(false);

  useOutsideClick(dropdownRef, () => setShowProfile(false));

  const submitChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      notify("Please complete all password fields", "warning");
      return;
    }

    if (newPassword.length < 6) {
      notify("New password must be at least 6 characters", "warning");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      notify("New password and confirm password do not match", "warning");
      return;
    }

    try {
      setIsSavingPassword(true);
      await onChangePassword(
        currentPassword,
        newPassword
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setShowChangePassword(false);
      setShowProfile(false);
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="relative">

      {/* BUTTON */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setShowProfile(!showProfile);
        }}
        className="flex items-center cursor-pointer gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-xl transition hover:bg-white/10"
      >

        <UserCircle2
          size={22}
          className="text-blue-400"
        />

        <span className="hidden font-medium md:block">
          Profile
        </span>

      </button>

      {/* DROPDOWN */}
      {showProfile && (
        <div
          ref={dropdownRef}
          className="absolute right-0 top-16 z-[9999] w-[360px] origin-top-right rounded-3xl border border-white/10 bg-[#0f172a]/95 p-5 shadow-2xl backdrop-blur-xl"
        >

          {/* PROFILE */}
          <div className="flex flex-col items-center text-center">

            <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-blue-500/10">

              <UserCircle2
                size={70}
                className="text-blue-400"
              />

            </div>

            <h2 className="text-xl font-bold">
              {loggedInInstructor ||
                "Instructor"}
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Instructor
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Cordova Public College
            </p>

          </div>

          {/* ACTIONS */}
          <div className="mt-6 space-y-3 border-t border-white/10 pt-5">

            <button
              onClick={() =>
                setShowChangePassword((p) => !p)
              }
              className="flex w-full items-center cursor-pointer justify-center gap-2 rounded-2xl bg-blue-600 py-3 font-semibold transition hover:bg-blue-500"
            >

              <KeyRound size={18} />

              Change Password

            </button>

            {showChangePassword && (
              <div className="rounded-2xl border border-white/10 bg-black/20 p-3 space-y-2">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) =>
                    setCurrentPassword(
                      e.target.value
                    )
                  }
                  placeholder="Current password"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-blue-400"
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) =>
                    setNewPassword(
                      e.target.value
                    )
                  }
                  placeholder="New password"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-blue-400"
                />
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) =>
                    setConfirmNewPassword(
                      e.target.value
                    )
                  }
                  placeholder="Confirm new password"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-blue-400"
                />
                <button
                  onClick={submitChangePassword}
                  disabled={isSavingPassword}
                  className="w-full rounded-xl bg-emerald-600 py-2 text-sm font-semibold transition hover:bg-emerald-500 disabled:opacity-50"
                >
                  {isSavingPassword
                    ? "Saving..."
                    : "Save Password"}
                </button>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="flex w-full items-center cursor-pointer justify-center gap-2 rounded-2xl bg-red-600 py-3 font-semibold transition hover:bg-red-500"
            >

              <LogOut size={18} />

              Logout

            </button>

          </div>

        </div>
      )}

    </div>
  );
}