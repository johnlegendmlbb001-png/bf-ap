"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiZap, FiArrowUpRight, FiCpu, FiShoppingBag, FiMessageSquare, FiArrowRight } from "react-icons/fi";
import Link from "next/link";

const INTEGRATION_MODES = [
  {
    id: "web",
    title: "Web Store & Checkout",
    icon: FiShoppingBag,
    badge: "Next.js / Shopify",
    desc: "Auto-recharge upon payment completion in under 1.2s.",
    code: `// Next.js / Node.js Payment Webhook Handler
export async function POST(req) {
  const { game, playerId, zoneId, packId } = await req.json();

  const res = await axios.post("https://api.bluebuff.in/api/service/order", {
    game, userId: playerId, zoneId, itemId: packId
  }, {
    headers: { "x-api-key": process.env.BLUEBUFF_API_KEY }
  });

  return Response.json({ success: true, orderId: res.data.orderId });
}`,
  },
  {
    id: "discord",
    title: "Discord Bot Command",
    icon: FiMessageSquare,
    badge: "Discord.js / Python",
    desc: "Instant top-ups from chat commands with live reply.",
    code: `// Discord.js Slash Command /recharge
client.on("interactionCreate", async (interaction) => {
  if (interaction.commandName !== "recharge") return;

  const res = await axios.post("https://api.bluebuff.in/api/service/order", {
    game: "mobile-legends",
    userId: interaction.options.getString("userid"),
    zoneId: interaction.options.getString("zoneid"),
    itemId: "86-diamonds"
  }, { headers: { "x-api-key": process.env.BLUEBUFF_API_KEY } });

  await interaction.reply(\`⚡ Delivered in 1.18s! Order: \${res.data.orderId}\`);
});`,
  },
  {
    id: "whatsapp",
    title: "WhatsApp & Telegram Bot",
    icon: FiZap,
    badge: "Baileys / Telebot",
    desc: "24/7 automated sales over chat with instant customer alert.",
    code: `// WhatsApp Bot Auto-Fulfillment Trigger
sock.ev.on("messages.upsert", async ({ messages }) => {
  const body = messages[0].message?.conversation || "";
  if (!body.startsWith("!buy")) return;

  const [, game, userId, zoneId, pack] = body.split(" ");
  const order = await bluebuff.createOrder({ game, userId, zoneId, itemId: pack });

  await sock.sendMessage(sender, {
    text: \`✅ Diamonds sent directly! Ref: \${order.orderId}\`
  });
});`,
  },
  {
    id: "webhooks",
    title: "Live Webhook Callbacks",
    icon: FiCpu,
    badge: "Event Callbacks",
    desc: "Listen for real-time order updates and low wallet balance alerts.",
    code: `// Express / Fastify Webhook Receiver
app.post("/api/bluebuff-webhook", (req, res) => {
  const { event, orderId, status, newBalance } = req.body;

  if (event === "order.completed") {
    sendCustomerSMS(orderId, "Your diamonds have been credited!");
  } else if (event === "balance.low") {
    alertAdmin(\`Wallet low: ₹\${newBalance}. Deposit via UPI.\`);
  }

  res.sendStatus(200);
});`,
  },
];

export default function IntegrationShowcase() {
  const [activeTab, setActiveTab] = useState(INTEGRATION_MODES[0]);

  return (
    <section className="py-10 sm:py-16 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-[11px] font-semibold uppercase tracking-wider mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              Developer Ready
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[var(--foreground)] leading-snug">
              Built for Any Stack or Bot
            </h2>
          </div>
          <Link
            href="/api-docs.html"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            <span>Full API Reference</span>
            <FiArrowUpRight size={13} />
          </Link>
        </div>

        {/* Interactive Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left: Tab selection list */}
          <div className="lg:col-span-5 flex flex-col gap-2 justify-center">
            {INTEGRATION_MODES.map((mode) => {
              const isSelected = activeTab.id === mode.id;
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  onClick={() => setActiveTab(mode)}
                  className={`text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                    isSelected
                      ? "bg-[var(--card)] border-[var(--accent)]"
                      : "bg-[var(--card)]/40 border-[var(--border)] hover:bg-[var(--card)]"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--foreground)]/5 text-[var(--muted)]"
                    }`}
                  >
                    <Icon size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-xs sm:text-sm font-semibold text-[var(--foreground)] truncate">
                        {mode.title}
                      </span>
                      <span
                        className={`text-[9px] font-medium px-2 py-0.5 rounded-full border ${
                          isSelected
                            ? "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/30"
                            : "bg-[var(--foreground)]/5 text-[var(--muted)] border-[var(--border)]"
                        }`}
                      >
                        {mode.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                      {mode.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Code window */}
          <div className="lg:col-span-7 min-w-0 flex flex-col justify-center">
            <motion.div
              key={activeTab.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="rounded-2xl bg-[#0b0f19] border border-slate-800 overflow-hidden font-mono flex flex-col justify-between"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-3.5 py-2.5 bg-white/[0.02] border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-700/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-700/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-700/80" />
                  </div>
                  <span className="ml-1 text-xs font-sans font-medium text-slate-300">
                    {activeTab.title}
                  </span>
                </div>
                <span className="text-[10px] font-sans font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  Ready to Deploy
                </span>
              </div>

              {/* Code */}
              <div
                className="p-3.5 sm:p-4 bg-[#070a12] overflow-x-auto no-scrollbar"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                <pre className="text-slate-200 text-[11px] sm:text-[11.5px] leading-relaxed">
                  <code>{activeTab.code}</code>
                </pre>
              </div>

              {/* Footer */}
              <div className="px-3.5 py-2 bg-white/[0.02] border-t border-slate-800 flex items-center justify-between text-xs font-sans text-slate-400">
                <span className="flex items-center gap-1.5 text-emerald-400 font-medium text-[11px]">
                  <FiCheck size={12} /> Production Ready
                </span>
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="text-slate-300 hover:text-white font-medium text-[11px] flex items-center gap-1 transition-colors"
                >
                  <span>Get Free API Key</span>
                  <FiArrowRight size={11} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
