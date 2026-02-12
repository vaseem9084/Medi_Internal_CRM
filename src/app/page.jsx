"use client";
import { motion } from "framer-motion";
import Link from "next/link";

const tools = [
  "Purchase Request Engine",
  "Finance Review Service",
  "Approval Routing System",
  "Email Notification Service",
  "Audit & Logs",
  "Role-Based Access Control",
];

export default function Home() {
  return (
    <main className="bg-[#eef8f3] min-h-screen">

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-6 py-28 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-bold text-gray-800"
        >
          Purchase Request <br />
          <span className="text-[#2f7a5b]">Internal Approval System</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 text-gray-600 max-w-3xl mx-auto text-lg"
        >
          Internal platform to manage purchase requests, financial reviews,
          approval routing, and automated communication across the organization.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <Link
            href="/login"
            className="bg-[#2f7a5b] text-white px-8 py-3 rounded-lg hover:bg-[#25664c] transition"
          >
            Login to System
          </Link>
        </motion.div>
      </section>

      {/* TECH TOOLS ANIMATION */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            visible: {
              transition: {
                staggerChildren: 0.12,
              },
            },
          }}
          className="grid sm:grid-cols-2 md:grid-cols-3 gap-6"
        >
          {tools.map((tool, index) => (
            <motion.div
              key={index}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
              whileHover={{ y: -6 }}
              className="bg-white border rounded-xl p-6 text-sm font-medium text-gray-700 hover:bg-[#f6fcf9] transition"
            >
              {tool}
            </motion.div>
          ))}
        </motion.div>
      </section>

    </main>
  );
}
