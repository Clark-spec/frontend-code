import { useEffect, useState, useRef, useMemo } from "react";
import useOutsideClick from "@/app/hooks/useOutsideClick";
import { Bell, Check, Trash2, X } from "lucide-react";
import { formatTime } from "@/lib/helpers";
import { notify } from "@/app/providers/ToastProvider";
import ConfirmDialog from "@/app/components/ui/ConfirmDialog";

type Props = {
  showNotif: boolean;
  setShowNotif: React.Dispatch<React.SetStateAction<boolean>>;
  incomingRequests: any[];
  updateRequestStatus: (
    id: number,
    status: "Pending" | "Approved" | "Rejected"
  ) => void;
  refreshRequests?: () => void | Promise<void>;
  instructorId?: number | string | null;
};

export default function NotificationDropdown({
  showNotif,
  setShowNotif,
  incomingRequests,
  updateRequestStatus,
  instructorId,
  refreshRequests,
}: Props) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dismissedIds, setDismissedIds] = useState<number[]>([]);
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useOutsideClick(dropdownRef, () => setShowNotif(false));

  const storageKey = instructorId
    ? `instructor_dismissed_notifs_${instructorId}`
    : null;

  useEffect(() => {
    if (!storageKey) return;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setDismissedIds(parsed.map(Number).filter(Number.isFinite));
      }
    } catch {
      setDismissedIds([]);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey) return;
    localStorage.setItem(storageKey, JSON.stringify(dismissedIds));
  }, [dismissedIds, storageKey]);

  const visibleRequests = useMemo(
    () =>
      incomingRequests.filter(
        (r) =>
          !dismissedIds.includes(Number(r.id)) &&
          !removedIds.includes(Number(r.id))
      ),
    [incomingRequests, dismissedIds, removedIds]
  );

  const removeFromView = (ids: number[]) => {
    setRemovedIds((prev) => [...new Set([...prev, ...ids])]);
    setDismissedIds((prev) => [...new Set([...prev, ...ids])]);
  };

  const handleDelete = (id: number) => {
    removeFromView([id]);
    notify("Notification dismissed", "info");
  };

  const handleDeleteAll = () => {
    const ids = visibleRequests.map((r) => Number(r.id));
    if (ids.length === 0) return;
    removeFromView(ids);
    setShowClearConfirm(false);
    notify("All notifications cleared from your list", "success");
    refreshRequests?.();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setShowNotif(!showNotif);
        }}
        className="relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl hover:bg-white/10 active:scale-[0.98]"
      >
        <Bell
          size={20}
          className={
            visibleRequests.length > 0
              ? "text-red-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]"
              : "text-white"
          }
        />
        {visibleRequests.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {visibleRequests.length}
          </span>
        )}
      </button>

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear all notifications?"
        message="This hides every notification from your panel. Student requests are not deleted — only removed from this list."
        confirmLabel="Yes, clear all"
        onCancel={() => setShowClearConfirm(false)}
        onConfirm={handleDeleteAll}
      />

      {showNotif && (
        <div
          ref={dropdownRef}
          className="absolute right-0 top-16 z-[9999] w-80 origin-top-right rounded-3xl border border-white/10 bg-[#0f172a]/95 p-6 shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Notifications</h3>
              <p className="text-sm text-gray-400">Incoming room requests</p>
            </div>
            {visibleRequests.length > 0 && (
              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                className="cursor-pointer text-sm font-medium text-red-400 hover:text-red-300"
              >
                Clear all
              </button>
            )}
          </div>

          {visibleRequests.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-black/20 p-6 text-center text-sm text-gray-400">
              No incoming requests
            </div>
          ) : (
            <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
              {visibleRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-white/10 bg-black/20 p-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-white">
                        {req.student_name}
                      </p>
                      <p className="mt-1 text-sm text-gray-400">
                        {req.room} • {req.type || "Request"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatTime(req.start_time)} –{" "}
                        {formatTime(req.end_time)}
                      </p>
                      {(req.message || req.type?.includes("Reserve")) && (
                        <p className="mt-2 text-xs text-cyan-200/90">
                          <span className="font-semibold text-cyan-300">
                            Note:{" "}
                          </span>
                          {req.message || req.student_name || "—"}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(req.id)}
                      className="cursor-pointer text-gray-500 hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mt-4 flex gap-2">
                    {req.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            removeFromView([req.id]);
                            updateRequestStatus(req.id, "Approved");
                            notify(
                              `Approved ${req.student_name}'s request`,
                              "success"
                            );
                          }}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-600 py-2 text-sm font-semibold hover:bg-green-500 active:scale-[0.99]"
                        >
                          <Check size={16} />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeFromView([req.id]);
                            updateRequestStatus(req.id, "Rejected");
                            notify(
                              `Rejected ${req.student_name}'s request`,
                              "info"
                            );
                          }}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 py-2 text-sm font-semibold hover:bg-red-500 active:scale-[0.99]"
                        >
                          <X size={16} />
                          Reject
                        </button>
                      </>
                    )}
                    {req.status === "Approved" && (
                      <div className="rounded-xl bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-400">
                        Approved
                      </div>
                    )}
                    {req.status === "Rejected" && (
                      <div className="rounded-xl bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400">
                        Rejected
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
