"use client";

import {
  MonitorSmartphone,
  Users,
  School,
} from "lucide-react";

import { motion } from "framer-motion";

const features = [
  {
    icon: School,
    title: "Smart Room Tracking",
    desc: "Monitor classroom occupancy with live status updates.",
  },
  {
    icon: Users,
    title: "Instant Availability",
    desc: "Find vacant classrooms quickly and efficiently.",
  },
  {
    icon: MonitorSmartphone,
    title: "Real-Time Insights",
    desc: "Access live occupancy data through an interactive dashboard.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="mx-auto max-w-7xl px-6 pb-28"
    >
      {/* Section Heading */}
      <div className="mb-16 text-center">
        <h2 className="text-4xl font-bold md:text-5xl">
          Powerful Features
        </h2>

        <p className="mt-4 text-lg text-gray-400">
          Everything you need to manage smart classrooms efficiently.
        </p>
      </div>

      {/* Cards */}
      <div className="grid gap-8 md:grid-cols-3">
        {features.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              viewport={{ once: true }}
              whileHover={{
                y: -8,
              }}
              className="group rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition-all duration-300 hover:border-blue-500/40 hover:bg-white/10"
            >
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 transition group-hover:bg-blue-500/20">
                <Icon
                  className="text-blue-400"
                  size={34}
                />
              </div>

              <h3 className="mb-4 text-2xl font-bold">
                {feature.title}
              </h3>

              <p className="leading-relaxed text-gray-400">
                {feature.desc}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}