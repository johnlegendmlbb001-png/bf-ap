"use client";

import { useState } from "react";
import {
  FiTerminal,
  FiCheck,
  FiCopy,
  FiPlay,
  FiShield,
  FiKey,
  FiZap,
  FiArrowRight,
} from "react-icons/fi";
import Link from "next/link";

type Lang = "curl" | "node" | "python" | "php";

interface EndpointDef {
  id: string;
  method: "POST" | "GET";
  label: string;
  path: string;
  latency: string;
  snippets: Record<Lang, string>;
  response: string;
}

const ENDPOINTS: EndpointDef[] = [
  {
    id: "order",
    method: "POST",
    label: "Create Order",
    path: "/api/service/order",
    latency: "1.18s",
    snippets: {
      curl: `curl -X POST "https://api.bluebuff.in/api/service/order" \\
  -H "x-api-key: bb_live_98a7f439c2e01b7" -H "Content-Type: application/json" \\
  -d '{"game":"mobile-legends","itemId":"86-diamonds","userId":"12345678","zoneId":"1234"}'`,
      node: `const res = await axios.post("https://api.bluebuff.in/api/service/order", 
  { game: "mobile-legends", itemId: "86-diamonds", userId: "12345678", zoneId: "1234" },
  { headers: { "x-api-key": "bb_live_98a7f439c2e01b7" } }
);`,
      python: `res = requests.post("https://api.bluebuff.in/api/service/order",
  json={"game": "mobile-legends", "itemId": "86-diamonds", "userId": "12345678", "zoneId": "1234"},
  headers={"x-api-key": "bb_live_98a7f439c2e01b7"}
)`,
      php: `$ch = curl_init("https://api.bluebuff.in/api/service/order");
curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => ["x-api-key: bb_live_..."], CURLOPT_POSTFIELDS => json_encode($payload)]);
echo curl_exec($ch);`,
    },
    response: `{
  "success": true,
  "status": "COMPLETED",
  "orderId": "BB-ORD-984210",
  "delivery": "INSTANT (1.18s)"
}`,
  },
  {
    id: "validate",
    method: "POST",
    label: "Player Check",
    path: "/api/service/validate",
    latency: "320ms",
    snippets: {
      curl: `curl -X POST "https://api.bluebuff.in/api/service/validate" \\
  -H "x-api-key: bb_live_98a7f439c2e01b7" -H "Content-Type: application/json" \\
  -d '{"game":"mobile-legends","userId":"12345678","zoneId":"1234"}'`,
      node: `const res = await axios.post("https://api.bluebuff.in/api/service/validate",
  { game: "mobile-legends", userId: "12345678", zoneId: "1234" },
  { headers: { "x-api-key": "bb_live_98a7f439c2e01b7" } }
);`,
      python: `res = requests.post("https://api.bluebuff.in/api/service/validate",
  json={"game": "mobile-legends", "userId": "12345678", "zoneId": "1234"},
  headers={"x-api-key": "bb_live_98a7f439c2e01b7"}
)`,
      php: `$ch = curl_init("https://api.bluebuff.in/api/service/validate");
curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => ["x-api-key: bb_live_..."], CURLOPT_POSTFIELDS => json_encode($check)]);
echo curl_exec($ch);`,
    },
    response: `{
  "success": true,
  "valid": true,
  "username": "MythicGlory_99",
  "region": "India / Asia"
}`,
  },
  {
    id: "balance",
    method: "GET",
    label: "Wallet Balance",
    path: "/api/service/balance",
    latency: "120ms",
    snippets: {
      curl: `curl -X GET "https://api.bluebuff.in/api/service/balance" \\
  -H "x-api-key: bb_live_98a7f439c2e01b7"`,
      node: `const res = await axios.get("https://api.bluebuff.in/api/service/balance", {
  headers: { "x-api-key": "bb_live_98a7f439c2e01b7" }
});`,
      python: `res = requests.get("https://api.bluebuff.in/api/service/balance",
  headers={"x-api-key": "bb_live_98a7f439c2e01b7"}
)`,
      php: `$ch = curl_init("https://api.bluebuff.in/api/service/balance");
curl_setopt($ch, CURLOPT_HTTPHEADER, ["x-api-key: bb_live_..."]);
echo curl_exec($ch);`,
    },
    response: `{
  "success": true,
  "balance": 25480.50,
  "currency": "INR",
  "tier": "RESELLER_PRO"
}`,
  },
];

const LANGUAGES: { id: Lang; label: string }[] = [
  { id: "curl", label: "cURL" },
  { id: "node", label: "Node.js" },
  { id: "python", label: "Python" },
  { id: "php", label: "PHP" },
];

export default function APIDemoConsole() {
  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointDef>(
    ENDPOINTS[0]
  );
  const [lang, setLang] = useState<Lang>("curl");
  const [isRunning, setIsRunning] = useState(false);
  const [showResponse, setShowResponse] = useState(true);
  const [copied, setCopied] = useState(false);

  const currentCode = selectedEndpoint.snippets[lang];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestCall = () => {
    setIsRunning(true);
    setShowResponse(false);
    setTimeout(() => {
      setIsRunning(false);
      setShowResponse(true);
    }, 350);
  };

  return (
    <div className="w-full max-w-full min-w-0 flex flex-col gap-1 relative">
      {/* Compact IDE Container */}
      <div className="w-full max-w-full min-w-0 rounded-xl sm:rounded-2xl bg-[#0b0f19] border border-slate-800 overflow-hidden font-mono text-xs">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-3 py-2 bg-white/[0.02] border-b border-slate-800 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex gap-1.5 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700/80" />
            </div>
            <span className="ml-1 text-[11px] font-sans font-medium text-slate-300 flex items-center gap-1.5 truncate">
              <FiTerminal size={11} className="text-slate-400 shrink-0" />
              api.bluebuff.in
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[9.5px] font-sans font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              200 OK • {selectedEndpoint.latency}
            </span>
          </div>
        </div>

        {/* Endpoint Selector Tabs */}
        <div
          className="flex border-b border-slate-800 bg-black/30 overflow-x-auto no-scrollbar max-w-full"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {ENDPOINTS.map((ep) => (
            <button
              key={ep.id}
              onClick={() => setSelectedEndpoint(ep)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-left border-r border-slate-800/80 transition-all text-[11px] font-sans shrink-0 ${
                selectedEndpoint.id === ep.id
                  ? "bg-white/[0.06] text-white font-medium border-b-2 border-b-[var(--accent)]"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
              }`}
            >
              <span
                className={`px-1 py-0.2 rounded text-[9.5px] font-mono font-bold ${
                  ep.method === "POST"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-blue-500/15 text-blue-400"
                }`}
              >
                {ep.method}
              </span>
              <span>{ep.label}</span>
            </button>
          ))}
        </div>

        {/* Language Tabs & Actions Bar */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-white/[0.015] border-b border-slate-800 text-xs font-sans">
          <div className="flex items-center gap-1">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                onClick={() => setLang(l.id)}
                className={`px-2 py-0.5 rounded transition-all text-[10.5px] font-medium ${
                  lang === l.id
                    ? "bg-white/10 text-white font-semibold"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.08] transition-all text-[10.5px] font-sans active:scale-95"
            >
              {copied ? (
                <FiCheck className="text-emerald-400" size={11} />
              ) : (
                <FiCopy size={11} />
              )}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <button
              onClick={handleTestCall}
              disabled={isRunning}
              className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-[var(--accent)] text-white font-medium hover:opacity-90 active:scale-95 transition-all text-[10.5px] disabled:opacity-50"
            >
              <FiPlay size={9} fill="currentColor" />
              <span>{isRunning ? "Sending..." : "Test Request"}</span>
            </button>
          </div>
        </div>

        {/* Code Snippet Body */}
        <div className="p-2.5 sm:p-3 bg-[#070a12] relative w-full max-w-full min-w-0 overflow-hidden">
          <div
            className="w-full max-w-full min-w-0 overflow-x-auto no-scrollbar"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <pre className="text-slate-200 font-mono text-[10.5px] sm:text-[11px] leading-snug max-w-full">
              <code>{currentCode}</code>
            </pre>
          </div>

          {/* Response Payload Box */}
          <div className="mt-2 pt-2 border-t border-slate-800/80 min-w-0">
            <div className="flex items-center justify-between text-[9px] font-sans font-medium uppercase tracking-wider text-slate-400 mb-1">
              <span className="flex items-center gap-1 text-emerald-400">
                <FiZap size={10} /> Response
              </span>
              <span className="text-slate-500 font-mono">application/json</span>
            </div>
            <div
              className="p-2 sm:p-2.5 rounded-lg bg-black/60 border border-slate-800/80 text-emerald-300 font-mono text-[10.5px] leading-tight overflow-x-auto no-scrollbar max-w-full min-w-0"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {isRunning ? (
                <div className="text-slate-400 py-0.5 flex items-center gap-1.5 text-[10.5px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>Processing request on live cluster...</span>
                </div>
              ) : showResponse ? (
                <pre className="max-w-full leading-tight">
                  <code>{selectedEndpoint.response}</code>
                </pre>
              ) : null}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="px-3 py-1.5 bg-white/[0.02] border-t border-slate-800 flex items-center justify-between text-[10.5px] font-sans text-slate-400">
          <span className="flex items-center gap-1 text-emerald-400 font-medium">
            <FiShield size={11} /> 99.99% SLA Uptime
          </span>
          <Link
            href="/dashboard/digital-gametopup/api-keys"
            className="text-slate-300 hover:text-white font-medium flex items-center gap-1 transition-colors"
          >
            <span>Get Free API Key</span>
            <FiArrowRight size={11} />
          </Link>
        </div>
      </div>
    </div>
  );
}
