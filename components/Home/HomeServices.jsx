import { WHATSAPP_LINK } from "@/config/site";
"use client";

import { motion } from "framer-motion";
import { FiUsers, FiGlobe, FiZap, FiArrowRight, FiMessageCircle } from "react-icons/fi";

const SERVICES = [
  {
    title: "Reseller Program",
    desc: "Get our lowest prices for your business. Fast delivery and big profits.",
    icon: FiUsers,
    badge: "BEST PRICE",
  },
  {
    title: "Your Own Site",
    desc: "Start your own brand. Get a full website with your name and automation.",
    icon: FiGlobe,
    badge: "FAST SETUP",
  },
  {
    title: "Custom Sites",
    desc: "We build special top-up websites with the look and features you want.",
    icon: FiZap,
    badge: "CUSTOM",
  },
];

export default function HomeServices() {
  const whatsappLink = WHATSAPP_LINK;

  return (
    <section className="py-8 bg-[var(--background)] relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[40%] bg-[var(--accent)]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10 px-6">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="mb-6"
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-[1px] bg-[var(--accent)]/30" />
            <span className="text-[var(--accent)] text-[8px] font-black uppercase tracking-widest italic opacity-40">Grow</span>
          </div>
          <h2 className="text-2xl font-black italic tracking-tighter uppercase leading-none">
            GROW YOUR <span className="text-[var(--accent)]">BUSINESS</span>
          </h2>
        </motion.div>

        {/* SERVICES CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          {SERVICES.map((service, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              onClick={() => window.open(whatsappLink, "_blank")}
              className="group cursor-pointer p-4 sm:p-5 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-[var(--accent)]/30 hover:bg-white/[0.04] transition-all duration-300 flex flex-col items-start"
            >
              {/* Icon */}
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-black transition-all duration-300 mb-4">
                <service.icon size={18} />
              </div>

              {/* Content */}
              <div className="space-y-1 mb-4">
                <div className="flex items-center gap-1.5 opacity-40 group-hover:opacity-100 transition-opacity">
                  <span className="text-[7px] font-black italic text-[var(--accent)] tracking-widest uppercase">
                    {service.badge}
                  </span>
                </div>
                <h3 className="text-base font-black uppercase tracking-tighter italic text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors leading-none">
                  {service.title}
                </h3>
                <p className="text-[10px] text-[var(--muted)] leading-tight italic opacity-40 font-bold uppercase tracking-tight">
                  {service.desc}
                </p>
              </div>

              {/* Action */}
              <div className="mt-auto flex items-center gap-2 text-[8px] font-black uppercase tracking-widest text-[var(--accent)] italic">
                Contact Us <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* BOTTOM STRIP */}
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white/[0.01] border border-white/5 border-dashed"
        >
          <p className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]/40 italic">
            Need custom deals?
          </p>
          <button
            onClick={() => window.open(whatsappLink, "_blank")}
            className="flex items-center gap-2 text-[var(--accent)] hover:scale-105 transition-all text-[9px] font-black uppercase tracking-widest italic"
          >
            <FiMessageCircle size={12} /> WhatsApp Us
          </button>
        </motion.div>
      </div>
    </section>
  );
}
