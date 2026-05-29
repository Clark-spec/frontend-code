type Props = {
  label?: string;
  children: React.ReactNode;
  hint?: string;
};

export function FormField({ label, children, hint }: Props) {
  return (
    <div>
      {label && (
        <label className="mb-2 block text-sm font-medium text-slate-300">
          {label}
        </label>
      )}
      {children}
      {hint && (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

export const inputClass =
  "w-full rounded-2xl border border-white/15 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20";

export const btnPrimary =
  "w-full cursor-pointer rounded-2xl bg-cyan-500 py-4 text-lg font-semibold text-slate-950 hover:bg-cyan-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50";

export const btnPrimaryBlue =
  "w-full cursor-pointer rounded-2xl bg-blue-600 py-4 text-lg font-semibold text-white hover:bg-blue-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50";

export const btnAction =
  "cursor-pointer rounded-2xl font-semibold active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50";
