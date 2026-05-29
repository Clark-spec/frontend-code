// app/dashboard/student/components/ProfileDropdown.tsx

import {
  UserCircle2,
  LogOut,
} from "lucide-react";

import { useRef } from "react";

import useOutsideClick from "@/app/hooks/useOutsideClick";

type Props = {
  showProfile: boolean;

  setShowProfile:
  React.Dispatch<
    React.SetStateAction<boolean>
  >;

  student: any;

  handleLogout: () => void;
};

export default function ProfileDropdown({
  showProfile,
  setShowProfile,
  student,
  handleLogout,
}: Props) {

  const dropdownRef =
    useRef<HTMLDivElement>(null);

  useOutsideClick(dropdownRef, () =>
    setShowProfile(false)
  );

  return (
    <div className="relative">

      {/* BUTTON */}
      <button
        onClick={(e) => {
          e.stopPropagation();

          setShowProfile(
            !showProfile
          );
        }}
        className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-xl hover:bg-white/10"
      >

        <UserCircle2
          size={22}
          className="text-blue-400"
        />

        <span className="hidden md:block font-medium">
          Profile
        </span>

      </button>

      {/* DROPDOWN */}
      {showProfile && student && (
        <div
          ref={dropdownRef}
          className="absolute right-0 top-16 z-[9999] w-80 rounded-3xl border border-white/10 bg-[#0f172a]/95 p-6 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95"
        >

          <div className="flex flex-col items-center text-center">

            <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-blue-500/10">

              <UserCircle2
                size={70}
                className="text-blue-400"
              />

            </div>

            <h2 className="text-xl font-bold">
              {student.full_name}
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              {student.section_name}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {student.student_id}
            </p>

          </div>

          <div className="mt-6 border-t border-white/10 pt-5">

            <button
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-600 py-3 font-semibold hover:bg-red-500 active:scale-[0.99]"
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