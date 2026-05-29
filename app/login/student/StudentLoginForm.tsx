"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, GraduationCap, IdCard } from "lucide-react";
import { notify } from "@/app/providers/ToastProvider";
import {
  btnPrimary,
  inputClass,
} from "@/app/components/ui/FormField";

export default function StudentLoginForm() {
  const [studentId, setStudentId] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("student_token");
    if (token) {
      router.replace("/dashboard/student");
    }
  }, [router]);

  const handleLogin = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!studentId.trim() || loading) return;

    setLoading(true);

    try {
      const res = await fetch(
        "http://127.0.0.1:8000/api/student/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ student_id: studentId.trim() }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        notify(data.message || "Login failed", "error");
        return;
      }

      localStorage.setItem("student_token", data.token);
      localStorage.setItem("student", JSON.stringify(data.student));
      notify("Welcome back!", "success");
      router.replace("/dashboard/student");
    } catch {
      notify("Could not reach server. Is the API running?", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#030712] px-6">
      <div className="absolute inset-0">
        <div className="absolute left-[-120px] top-[-120px] h-[320px] w-[320px] rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute bottom-[-120px] right-[-120px] h-[320px] w-[320px] rounded-full bg-cyan-500/20 blur-3xl" />
      </div>

      <motion.div
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute right-20 top-40 hidden h-32 w-32 rounded-3xl bg-cyan-500/10 backdrop-blur-xl lg:block"
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl"
      >
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10">
            <GraduationCap className="text-cyan-400" />
          </div>
          <h1 className="text-4xl font-bold text-white">Student Login</h1>
          <p className="mt-2 text-center text-gray-400">
            Access classroom availability
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label
              htmlFor="student-id"
              className="mb-2 block text-sm text-gray-300"
            >
              Student ID
            </label>
            <div className="relative">
              <IdCard
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                id="student-id"
                type="text"
                autoComplete="username"
                placeholder="Enter your Student ID"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className={`${inputClass} py-4 pl-12`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !studentId.trim()}
            className={btnPrimary}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex w-full items-center justify-center gap-2 text-sm text-gray-400 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Home page
          </button>
        </form>
      </motion.div>
    </main>
  );
}
