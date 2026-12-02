"use client";

import { FiLayers, FiZap, FiCheckCircle, FiGlobe, FiCpu, FiShare2, FiMessageCircle } from "react-icons/fi";
import { WHATSAPP_LINK } from "@/config/site";

export default function OurProductsPage() {
  const products = [
    {
      id: "topup-web",
      name: "mlbbtopup.in",
      tagline: "Game top-up storefront",
      desc: "Fast and automated website for your game top-up business. Quick setup with multi-game support.",
      icon: FiLayers,
      features: [
        "Player ID check",
        "Multi-game support",
        "Automatic wallet",
        "Admin dashboard",
        "Custom branding",
        "Secure payments"
      ],
      link: "https://mlbbtopup.in",
      docs: "/api-docs.html",
    },
    {
      id: "payment-gateway",
      name: "pay.mlbbtopup.in",
      tagline: "Fast & safe payments",
      desc: "Secure way to accept customer payments with instant settlement and reliable processing.",
      icon: FiZap,
      features: [
        "Fast settlements",
        "High success rate",
        "UPI & Netbanking",
        "Encrypted transactions",
        "Simple API integration",
        "24/7 Monitoring"
      ],
      link: "https://pay.mlbbtopup.in",
      docs: "https://pay.mlbbtopup.in",
    },
    {
      id: "games-bluebuff",
      name: "games.bluebuff.in",
      tagline: "Digital gaming destination",
      desc: "Wide range of games and top-up options seamlessly integrated for the fastest checkout.",
      icon: FiGlobe,
      features: [
        "Wide game catalog",
        "Instant delivery",
        "Member rewards",
        "Safe checkout",
        "Live support",
        "Clean interface"
      ],
      link: "https://games.bluebuff.in",
      docs: "/games",
    },
    {
      id: "web-bluebuff",
      name: "Web.BlueBuff.in",
      tagline: "Link in bio & site builder",
      desc: "Create your own customizable link-in-bio page or mini website in minutes without coding.",
      icon: FiShare2,
      isNew: true,
      features: [
        "Custom bio pages",
        "Drag & drop builder",
        "Custom domains",
        "Social link hub",
        "Click analytics",
        "Mobile responsive"
      ],
      link: "https://web.bluebuff.in",
      docs: "https://web.bluebuff.in",
    },
    {
      id: "api-bluebuff",
      name: "API.BlueBuff.in",
      tagline: "Game top-up API aggregator",
      desc: "Enterprise 3rd party game API aggregator with automated fulfillment and sub-second latency.",
      icon: FiCpu,
      isNew: true,
      features: [
        "Sub-second delivery",
        "Real-time webhooks",
        "Multi-game API",
        "Developer API keys",
        "Auto ID validation",
        "99.9% Uptime SLA"
      ],
      link: "https://api.bluebuff.in",
      docs: "/api-docs.html",
    },
    {
      id: "bot-bluebuff",
      name: "BlueBuff Automation Bots",
      tagline: "Telegram & WhatsApp automation",
      desc: "Run your game top-up business on autopilot with automated Telegram and WhatsApp bot ordering.",
      icon: FiMessageCircle,
      isNew: true,
      features: [
        "Telegram & WhatsApp",
        "Auto wallet deduct",
        "White-label branding",
        "Instant alerts",
        "High availability",
        "Admin control panel"
      ],
      link: WHATSAPP_LINK,
      docs: "/services",
    }
  ];

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <main className="pt-6 md:pt-10 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)] tracking-tight">
              Our Products
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
              Tools and infrastructure to power your gaming business.
            </p>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {products.map((product, i) => (
              <div
                key={product.id}
                className="flex flex-col p-4 sm:p-5 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xs hover:border-[var(--muted)]/50 transition-colors"
              >
                <div className="flex justify-between items-center mb-3">
                  <div className="w-9 h-9 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                    <product.icon size={18} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 bg-[var(--background)] text-[var(--muted)] border border-[var(--border)] text-[10px] font-medium rounded-md">
                      0{i + 1}
                    </span>
                    {(product as any).isNew && (
                      <span className="px-2 py-0.5 bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/30 text-[10px] font-semibold rounded-md">
                        NEW
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1 flex-1">
                  <h2 className="text-base font-semibold text-[var(--foreground)] leading-snug">
                    {product.name}
                  </h2>
                  <p className="text-xs font-medium text-[var(--accent)]">
                    {product.tagline}
                  </p>
                  <p className="text-xs text-[var(--muted)] leading-relaxed pt-1">
                    {product.desc}
                  </p>

                  <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 pt-3">
                    {product.features.map((feature, j) => (
                      <div key={j} className="flex items-center gap-1.5">
                        <FiCheckCircle className="text-[var(--accent)] shrink-0" size={12} />
                        <span className="text-[11px] text-[var(--muted)] truncate">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-4 mt-auto border-t border-[var(--border)]">
                  <a
                    href={product.link || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:opacity-90 transition-opacity text-center"
                  >
                    Open Product
                  </a>
                  <a
                    href={(product as any).docs || product.link || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium text-[var(--foreground)] hover:bg-[var(--card)] transition-colors text-center"
                  >
                    Docs
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Infrastructure Banner */}
          <div className="mt-8 px-4 py-3 sm:px-5 sm:py-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-[var(--foreground)] leading-tight">
                Need custom integrations or solutions?
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Get in touch with our team for bespoke gaming infrastructure and API access.
              </p>
            </div>
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-[var(--foreground)] text-[var(--background)] text-xs font-medium hover:opacity-90 transition-opacity shrink-0"
            >
              Contact Sales
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
