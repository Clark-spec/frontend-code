import { Bell, Trash2, Radio } from "lucide-react";
import { useEffect, useState, useRef, useMemo } from "react";
import useOutsideClick from "@/app/hooks/useOutsideClick";
import {
  formatScheduleDaysDisplay,
  formatTime,
  isRequestActiveNow,
} from "@/lib/helpers";
import { deleteRequest } from "@/app/services/requestService";
import { notify } from "@/app/providers/ToastProvider";
import ConfirmDialog from "@/app/components/ui/ConfirmDialog";

type Props = {
  requests: any[];
  showNotif: boolean;
  setShowNotif: React.Dispatch<React.SetStateAction<boolean>>;
  studentId?: number | string;
  refreshRequests?: () => void | Promise<void>;
};

function statusLabel(r: any): {
  text: string;
  className: string;
  detail?: string;
} {
  const active = isRequestActiveNow(r);

  if (active) {
    return {
      text: "Session active",
      className: "text-red-400",
      detail: "Room is in use right now",
    };
  }

  if (r.status === "Approved") {
    return {
      text: "Approved",
      className: "text-green-400",
      detail: "You can start when your time slot begins",
    };
  }

  if (r.status === "Rejected") {
    return {
      text: "Rejected",
      className: "text-red-400",
      detail: r.message || "Request was declined",
    };
  }

  if (r.status === "Completed") {
    return {
      text: "Completed",
      className: "text-blue-400",
      detail: "Session has ended",
    };
  }

  return {
    text: "Pending",
    className: "text-amber-400",
    detail: "Waiting for instructor response",
  };
}

export default function NotificationDropdown({
  requests,
  showNotif,
  setShowNotif,
  studentId,
  refreshRequests,
}: Props) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dismissedIds, setDismissedIds] = useState<number[]>([]);
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);

  useOutsideClick(dropdownRef, () => setShowNotif(false));

  const storageKey = studentId
    ? `student_dismissed_notifs_${studentId}`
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
      requests.filter(
        (r) =>
          !dismissedIds.includes(Number(r.id)) &&
          !removedIds.includes(Number(r.id))
      ),
    [requests, dismissedIds, removedIds]
  );

  const removeFromView = (ids: number[]) => {
    setRemovedIds((prev) => [...new Set([...prev, ...ids])]);
    setDismissedIds((prev) => [...new Set([...prev, ...ids])]);
  };

  const handleDelete = async (r: any) => {
    const id = Number(r.id);
    removeFromView([id]);

    try {
      if (!isRequestActiveNow(r) && studentId != null) {
        const res = await deleteRequest(id, studentId, "student");
        if (!res?.success) {
          setRemovedIds((prev) => prev.filter((x) => x !== id));
          setDismissedIds((prev) => prev.filter((x) => x !== id));
          notify(res?.message || "Failed to remove notification", "error");
          return;
        }
      }
      await refreshRequests?.();
      notify("Notification removed", "info");
    } catch (err) {
      console.error(err);
      setRemovedIds((prev) => prev.filter((x) => x !== id));
      setDismissedIds((prev) => prev.filter((x) => x !== id));
      notify("Could not update notifications", "error");
    }
  };

  const handleDeleteAll = async () => {
    const ids = visibleRequests.map((r) => Number(r.id));
    if (ids.length === 0) return;

    setClearing(true);
    removeFromView(ids);

    try {
      for (const req of visibleRequests) {
        if (!isRequestActiveNow(req) && studentId != null) {
          await deleteRequest(Number(req.id), studentId, "student");
        }
      }
      await refreshRequests?.();
      notify("All notifications cleared", "success");
      setShowClearConfirm(false);
    } catch (err) {
      console.error(err);
      setRemovedIds((prev) => prev.filter((id) => !ids.includes(id)));
      setDismissedIds((prev) => prev.filter((id) => !ids.includes(id)));
      notify("Could not clear all notifications", "error");
    } finally {
      setClearing(false);
    }
  };

  const notificationCount = visibleRequests.length;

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
            notificationCount > 0 ? "text-red-400" : "text-white"
          }
        />
        {notificationCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {notificationCount}
          </span>
        )}
      </button>

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear all notifications?"
        message="This will remove every notification from your list. Active sessions stay on your requests list. This cannot be undone."
        confirmLabel="Yes, clear all"
        loading={clearing}
        onCancel={() => !clearing && setShowClearConfirm(false)}
        onConfirm={handleDeleteAll}
      />

      {showNotif && (
        <div
          ref={dropdownRef}
          className="absolute right-0 top-16 z-[9999] w-96 rounded-3xl border border-white/10 bg-[#0f172a]/95 p-5 shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Notifications</h3>
              <p className="text-sm text-gray-400">
                Request updates & session status
              </p>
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
            <div className="rounded-2xl border border-white/10 bg-black/20 p-5 text-center text-sm text-gray-400">
              No notifications yet
            </div>
          ) : (
            <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
              {visibleRequests.map((r) => {
                const status = statusLabel(r);
                const active = isRequestActiveNow(r);

                return (
                  <div
                    key={r.id}
                    className={`relative rounded-2xl border p-4 ${
                      active
                        ? "border-red-500/30 bg-red-500/10"
                        : "border-white/10 bg-black/20"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleDelete(r)}
                      className="absolute right-3 top-3 cursor-pointer text-gray-500 hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>

                    <div className="flex items-center gap-2 pr-8">
                      {active && (
                        <Radio
                          size={14}
                          className="shrink-0 animate-pulse text-red-400"
                        />
                      )}
                      <p className="font-semibold text-white">{r.room}</p>
                    </div>

                    <p className="mt-1 text-sm text-gray-400">
                      {r.type || "Room request"} • {formatScheduleDaysDisplay(r.days)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatTime(r.start_time)} – {formatTime(r.end_time)}
                    </p>

                    <p
                      className={`mt-2 text-sm font-semibold ${status.className}`}
                    >
                      {status.text}
                    </p>
                    {status.detail && (
                      <p className="mt-0.5 text-xs text-gray-500">
                        {status.detail}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
