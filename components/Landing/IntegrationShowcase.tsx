"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiCode, FiBell, FiCpu, FiMessageSquare, FiSend, FiArrowUpRight, FiCheck } from "react-icons/fi";
import Link from "next/link";

const INTEGRATION_MODES = [
  {
    id: "webhooks",
    title: "Real-Time Webhooks",
    icon: FiBell,
    badge: "Event Driven",
    desc: "Receive instant cryptographic signed HTTP POST payloads the second an order updates or completes.",
    code: `// Express / Next.js Webhook Handler
app.post("/api/webhook/bluebuff", (req, res) => {
  const { event, orderId, status, player, diamonds } = req.body;

  if (event === "order.completed") {
    console.log(\`[SUCCESS] \${diamonds} diamonds sent to \${player.username}\`);
    // Notify your user on Telegram / Discord / WhatsApp
  }
  res.status(200).json({ received: true });
});`
  },
  {
    id: "telegram",
    title: "Telegram Bot Integration",
    icon: FiSend,
    badge: "Bot Engine",
    desc: "Connect your Telegram channel or group to accept orders, auto-recharge, and deliver items directly to players in chat.",
    code: `// Telegram Bot (GrammY / Telegraf)
bot.command("topup", async (ctx) => {
  const [game, userId, zoneId] = ctx.match.split(" ");
  
  // 1. Verify player
  const player = await bluebuff.validate({ game, userId, zoneId });
  
  // 2. Instant order delivery
  const order = await bluebuff.createOrder({ game, itemId: "86-diamonds", userId, zoneId });
  await ctx.reply(\`✅ Sent to \${player.username}! Order: \${order.id}\`);
});`
  },
  {
    id: "whatsapp",
    title: "WhatsApp Store Bot",
    icon: FiMessageSquare,
    badge: "Instant Top-Up",
    desc: "Automate sales on WhatsApp. Send payment QR codes, confirm Player IDs, and complete transactions automatically 24/7.",
    code: `// WhatsApp Bot (Baileys / Cloud API)
async function handleUserMessage(sender, message) {
  if (message.startsWith("!buy")) {
    const quote = await bluebuff.getRates("mobile-legends");
    await sendWhatsAppQR(sender, quote.price);
    // On UPI payment callback, auto fulfill via BlueBuff API!
  }
}`
  },
  {
    id: "rest",
    title: "REST & Microservices",
    icon: FiCpu,
    badge: "Any Language",
    desc: "Standard JSON over HTTPS with standard HTTP status codes, Bearer/Header auth, and sub-second execution.",
    code: `// Python Fast-API Service
@app.post("/recharge")
async def recharge_player(req: RechargeRequest):
    async with httpx.AsyncClient() as client:
        res = await client.post(
            "https://api.bluebuff.in/api/service/order",
            headers={"x-api-key": os.getenv("BLUEBUFF_KEY")},
            json=req.dict()
        )
        return res.json()`
  }
];

export default function IntegrationShowcase() {
  const [activeTab, setActiveTab] = useState(INTEGRATION_MODES[0]);

  return (
    <section className="py-16 sm:py-24 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 sm:mb-16">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-5 h-0.5 bg-[var(--accent)] rounded-full" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">
                Developer Ecosystem
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-[900] tracking-tight uppercase leading-none">
              Built For <span className="text-[var(--accent)]">Any Stack Or Bot</span>
            </h2>
          </div>
          <Link
            href="/api-docs.html"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
          >
            Full API Documentation <FiArrowUpRight size={12} />
          </Link>
        </div>

        {/* Interactive Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left: Tab selection list */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            {INTEGRATION_MODES.map((mode) => {
              const isSelected = activeTab.id === mode.id;
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  onClick={() => setActiveTab(mode)}
                  className={`text-left p-4 sm:p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                    isSelected
                      ? "bg-[var(--card)] border-[var(--accent)] shadow-lg shadow-purple-500/10"
                      : "bg-[var(--card)]/30 border-[var(--border)] hover:bg-[var(--card)]/60 hover:border-white/10"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                      isSelected
                        ? "bg-[var(--accent)] text-white shadow-md shadow-purple-500/30"
                        : "bg-white/5 text-[var(--muted)]"
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-black uppercase tracking-tight text-[var(--foreground)] truncate">
                        {mode.title}
                      </span>
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full border ${
                        isSelected
                          ? "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/30"
                          : "bg-white/5 text-[var(--muted)] border-white/5"
                      }`}>
                        {mode.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)] line-clamp-2 leading-relaxed">
                      {mode.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Code window */}
          <div className="lg:col-span-7 min-w-0">
            <motion.div
              key={activeTab.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className="rounded-2xl bg-[#080a10] border border-white/15 shadow-2xl overflow-hidden font-mono"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-white/[0.04] border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="ml-2 text-xs font-sans font-bold text-gray-300">
                    {activeTab.title} Example
                  </span>
                </div>
                <span className="text-[9px] font-sans font-black text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/20">
                  Ready to Deploy
                </span>
              </div>

              {/* Code */}
              <div 
                className="p-4 sm:p-5 overflow-x-auto no-scrollbar"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                <pre className="text-gray-300 text-xs sm:text-[12.5px] leading-relaxed">
                  <code>{activeTab.code}</code>
                </pre>
              </div>

              {/* Footer */}
              <div className="px-4 py-3 bg-black/80 border-t border-white/10 flex items-center justify-between text-xs font-sans text-gray-400">
                <span className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-bold">
                  <FiCheck size={13} /> Tested & verified with production clusters
                </span>
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="text-purple-400 hover:text-purple-300 font-bold text-[11px]"
                >
                  Get API Key →
                </Link>
              </div>
            </motion.div>
          </div>

        </div>

      </div>
    </section>
  );
}
