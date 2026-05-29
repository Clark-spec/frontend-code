"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

type ToastItem = {
  id: number;
  message: string;
  type: ToastType;
  createdAt: number;
};

type ToastContextValue = {
  toast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

let toastDispatcher: ToastContextValue["toast"] | null = null;

export function notify(message: string, type: ToastType = "info") {
  if (toastDispatcher) {
    toastDispatcher(message, type);
    return;
  }
  if (typeof window !== "undefined") {
    console.warn("[toast]", type, message);
  }
}

const CONFIG: Record<
  ToastType,
  {
    title: string;
    border: string;
    glow: string;
    bar: string;
    iconBg: string;
    icon: string;
    Icon: typeof Info;
  }
> = {
  success: {
    title: "Success",
    border: "border-emerald-400/50",
    glow: "shadow-[0_0_40px_rgba(16,185,129,0.25)]",
    bar: "bg-emerald-400",
    iconBg: "bg-emerald-500/20",
    icon: "text-emerald-400",
    Icon: CheckCircle2,
  },
  error: {
    title: "Error",
    border: "border-red-400/50",
    glow: "shadow-[0_0_40px_rgba(239,68,68,0.25)]",
    bar: "bg-red-400",
    iconBg: "bg-red-500/20",
    icon: "text-red-400",
    Icon: XCircle,
  },
  warning: {
    title: "Warning",
    border: "border-amber-400/50",
    glow: "shadow-[0_0_40px_rgba(245,158,11,0.22)]",
    bar: "bg-amber-400",
    iconBg: "bg-amber-500/20",
    icon: "text-amber-400",
    Icon: AlertCircle,
  },
  info: {
    title: "Notice",
    border: "border-blue-400/50",
    glow: "shadow-[0_0_40px_rgba(59,130,246,0.22)]",
    bar: "bg-blue-400",
    iconBg: "bg-blue-500/20",
    icon: "text-blue-400",
    Icon: Info,
  },
};

const TOAST_DURATION_MS = 5000;

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: number) => void;
}) {
  const [progress, setProgress] = useState(100);
  const cfg = CONFIG[item.type];
  const Icon = cfg.Icon;

  useEffect(() => {
    const start = item.createdAt;
    const tick = () => {
      const elapsed = Date.now() - start;
      const left = Math.max(
        0,
        100 - (elapsed / TOAST_DURATION_MS) * 100
      );
      setProgress(left);
      if (left <= 0) onDismiss(item.id);
    };
    tick();
    const interval = setInterval(tick, 50);
    return () => clearInterval(interval);
  }, [item.createdAt, item.id, onDismiss]);

  return (
    <div
      className={`pointer-events-auto relative overflow-hidden rounded-2xl border bg-gradient-to-br from-slate-900/98 via-slate-900/95 to-slate-950/98 p-4 backdrop-blur-xl ${cfg.border} ${cfg.glow} animate-[toast-in_0.35s_ease-out]`}
      role="status"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

      <div className="flex items-start gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${cfg.iconBg}`}
        >
          <Icon size={22} className={cfg.icon} />
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-center gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {cfg.title}
            </p>
            <Sparkles size={12} className="text-slate-500" />
          </div>
          <p className="mt-1 text-sm font-medium leading-snug text-slate-100">
            {item.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          className="shrink-0 cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-white/10 hover:text-white"
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${cfg.bar}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [
      ...prev,
      { id, message, type, createdAt: Date.now() },
    ]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    toastDispatcher = toast;
    return () => {
      toastDispatcher = null;
    };
  }, [toast]);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="pointer-events-none fixed left-1/2 top-5 z-[200000] flex w-[min(100%,28rem)] -translate-x-1/2 flex-col gap-3 px-4 sm:top-6"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <ToastCard key={t.id} item={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
