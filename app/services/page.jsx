"use client";

import { WHATSAPP_LINK } from "@/config/site";
import { FiCpu, FiCode, FiCloud, FiTrendingUp, FiShoppingCart, FiArrowRight, FiMessageCircle, FiSend } from "react-icons/fi";

export default function ServicesPage() {
  const whatsappLink = WHATSAPP_LINK;

  const services = [
    {
      title: "API Connections",
      desc: "Fast, automated connections for top-ups and game data fulfillment.",
      icon: FiCpu,
      badge: "Fast Delivery",
      active: true,
    },
    {
      title: "Custom Websites",
      desc: "High-performance custom gaming storefronts and web applications.",
      icon: FiCode,
      badge: "Storefront",
      active: true,
    },
    {
      title: "Cloud Hosting",
      desc: "Reliable, low-latency cloud infrastructure built for high traffic.",
      icon: FiCloud,
      badge: "Infrastructure",
      active: true,
    },
    {
      title: "SEO & Growth",
      desc: "Search engine optimization and digital marketing for gaming sites.",
      icon: FiTrendingUp,
      badge: "Marketing",
      active: true,
    },
    {
      title: "Gaming Store Setup",
      desc: "Turnkey white-label solutions to launch your own gaming store.",
      icon: FiShoppingCart,
      badge: "Turnkey",
      active: true,
    },
    {
      title: "WhatsApp Bots",
      desc: "Automated customer support and order placement via WhatsApp.",
      icon: FiMessageCircle,
      badge: "Automation",
      active: true,
    },
    {
      title: "Telegram Bots",
      desc: "Fast and secure Telegram bot integrations for automated ordering.",
      icon: FiSend,
      badge: "Automation",
      active: true,
    },
  ];

  return (
    <section className="min-h-screen bg-[var(--background)] text-[var(--foreground)] pb-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto pt-6 md:pt-10">
        {/* HEADER */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)] tracking-tight">
            Our Solutions
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            Technology and automated tools to scale your gaming business.
          </p>
        </div>

        {/* SERVICES LIST */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {services.map((service, i) => {
            const Icon = service.icon;
            return (
              <div
                key={i}
                onClick={() => service.active && window.open(whatsappLink, "_blank")}
                className="group p-4 sm:p-5 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xs hover:border-[var(--muted)]/50 transition-colors flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <div className="w-9 h-9 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                      <Icon size={18} />
                    </div>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[var(--background)] text-[var(--muted)] border border-[var(--border)]">
                      {service.badge}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    {service.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed mt-1">
                    {service.desc}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-[var(--border)] flex items-center justify-between text-xs font-medium text-[var(--accent)]">
                  <span>Inquire Now</span>
                  <FiArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA SECTION */}
        <div className="mt-8 px-4 py-3 sm:px-5 sm:py-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-[var(--foreground)] leading-tight">
              Ready to get started?
            </h4>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Our team is available to help design and implement the right solution for you.
            </p>
          </div>
          <button
            onClick={() => window.open(whatsappLink, "_blank")}
            className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:opacity-90 transition-opacity flex items-center gap-2 shrink-0"
          >
            <FiMessageCircle size={14} />
            <span>Message Us on WhatsApp</span>
          </button>
        </div>
      </div>
    </section>
  );
}
