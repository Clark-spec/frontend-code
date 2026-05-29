"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MonitorSmartphone } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative flex min-h-[85vh] flex-col items-center justify-center overflow-hidden px-6 text-center">

      {/* Floating Circle */}
      <motion.div
        animate={{ y: [0, -20, 0] }}
        transition={{
          duration: 5,
          repeat: Infinity,
        }}
        className="absolute left-20 top-40 hidden h-32 w-32 rounded-full bg-blue-500/10 blur-2xl lg:block"
      />

      {/* Floating Box */}
      <motion.div
        animate={{ y: [0, 20, 0] }}
        transition={{
          duration: 6,
          repeat: Infinity,
        }}
        className="absolute bottom-20 right-20 hidden h-40 w-40 rounded-3xl bg-cyan-500/10 blur-2xl lg:block"
      />

      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8 flex items-center gap-3 rounded-full border border-blue-500/20 bg-blue-500/10 px-6 py-3 backdrop-blur-xl"
      >
        <MonitorSmartphone className="text-blue-400" />
        
        <span className="text-sm font-medium text-blue-300">
          Smart Campus Technology
        </span>
      </motion.div>

      {/* Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.7 }}
        className="max-w-5xl text-5xl font-extrabold leading-tight md:text-7xl"
      >
        Monitor Classrooms
        <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
          {" "}In Real-Time
        </span>
      </motion.h1>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-8 max-w-2xl text-lg leading-relaxed text-gray-400 md:text-xl"
      >
        A modern classroom monitoring platform for tracking
        occupancy, schedules, instructors, and students —
        all in one intelligent dashboard.
      </motion.p>

      {/* Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-12 flex flex-col gap-5 sm:flex-row"
      >
        <Link
          href="/login/instructor"
          className="rounded-2xl bg-blue-600 px-8 py-4 text-lg font-semibold transition-all duration-300 hover:scale-105 hover:bg-blue-500"
        >
          Instructor Login
        </Link>

        <Link
          href="/login/student"
          className="rounded-2xl border border-white/10 bg-white/5 px-8 py-4 text-lg font-semibold backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:bg-white/10"
        >
          Student Login
        </Link>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-20 grid grid-cols-2 gap-10 md:grid-cols-4"
      >
        {[
          ["50+", "Smart Rooms"],
          ["1000+", "Students"],
          ["99%", "System Uptime"],
          ["24/7", "Monitoring"],
        ].map(([value, label]) => (
          <div key={label}>
            <h3 className="text-3xl font-bold text-white">
              {value}
            </h3>

            <p className="mt-2 text-gray-500">
              {label}
            </p>
          </div>
        ))}
      </motion.div>
    </section>
  );
}