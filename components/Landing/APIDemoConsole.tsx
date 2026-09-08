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
  "delivery": "INSTANT",
  "newBalance": 25340.50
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
    <div className="w-full max-w-full min-w-0 flex flex-col gap-1.5 relative">
      {/* Compact IDE Container */}
      <div className="w-full max-w-full min-w-0 rounded-xl sm:rounded-2xl bg-[#090b10] border border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)] overflow-hidden font-mono text-xs">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-3 py-2 bg-white/[0.03] border-b border-white/[0.08] min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex gap-1.5 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <span className="ml-1 text-[11px] font-sans font-medium text-neutral-300 flex items-center gap-1 truncate">
              <FiTerminal size={12} className="text-cyan-400 shrink-0" />
              api.bluebuff.in
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-sans font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              200 OK • {selectedEndpoint.latency}
            </span>
          </div>
        </div>

        {/* Endpoint Selector Tabs */}
        <div
          className="flex border-b border-white/[0.08] bg-black/40 overflow-x-auto no-scrollbar max-w-full"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {ENDPOINTS.map((ep) => (
            <button
              key={ep.id}
              onClick={() => setSelectedEndpoint(ep)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-left border-r border-white/[0.06] transition-all text-[11px] font-sans shrink-0 ${
                selectedEndpoint.id === ep.id
                  ? "bg-white/[0.06] text-white font-semibold border-b-2 border-b-cyan-400"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.02]"
              }`}
            >
              <span
                className={`px-1 py-0.5 rounded text-[9px] font-bold ${
                  ep.method === "POST"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-blue-500/20 text-blue-400"
                }`}
              >
                {ep.method}
              </span>
              <span>{ep.label}</span>
            </button>
          ))}
        </div>

        {/* Language Tabs & Actions Bar */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-white/[0.02] border-b border-white/[0.06] text-[11px] font-sans">
          <div className="flex items-center gap-1">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                onClick={() => setLang(l.id)}
                className={`px-2 py-0.5 rounded transition-all font-medium ${
                  lang === l.id
                    ? "bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30"
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-neutral-300 hover:text-white hover:bg-white/[0.08] transition-all text-[10px] font-sans active:scale-95"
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
              className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-500 text-black font-semibold hover:bg-emerald-400 active:scale-95 transition-all text-[10px] shadow-sm shadow-emerald-500/30 disabled:opacity-50"
            >
              <FiPlay size={9} fill="currentColor" />
              <span>{isRunning ? "Running..." : "Test Request"}</span>
            </button>
          </div>
        </div>

        {/* Code Snippet Body */}
        <div className="p-3 bg-[#06070a] relative w-full max-w-full min-w-0 overflow-hidden">
          <div
            className="w-full max-w-full min-w-0 overflow-x-auto no-scrollbar"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <pre className="text-neutral-200 font-mono text-[11px] leading-snug max-w-full">
              <code>{currentCode}</code>
            </pre>
          </div>

          {/* Compact Response Payload Box */}
          <div className="mt-2.5 pt-2 border-t border-white/[0.08] min-w-0">
            <div className="flex items-center justify-between text-[9px] font-sans font-medium uppercase tracking-wider text-neutral-400 mb-1">
              <span className="flex items-center gap-1 text-emerald-400">
                <FiZap size={10} /> Live Response
              </span>
              <span className="text-neutral-500">application/json</span>
            </div>
            <div
              className="p-2 rounded-lg bg-black/80 border border-emerald-500/30 text-emerald-300 font-mono text-[10.5px] leading-tight overflow-x-auto no-scrollbar max-w-full min-w-0 shadow-inner"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {isRunning ? (
                <div className="text-neutral-400 py-0.5 flex items-center gap-1.5 text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>Executing request on cluster [in-mumbai-01]...</span>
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
        <div className="px-3 py-1.5 bg-white/[0.02] border-t border-white/[0.08] flex items-center justify-between text-[10px] font-sans text-neutral-400">
          <span className="flex items-center gap-1 text-emerald-400 font-medium">
            <FiShield size={11} /> 99.99% SLA Uptime
          </span>
          <Link
            href="/dashboard/digital-gametopup/api-keys"
            className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-0.5 transition-colors"
          >
            <FiKey size={11} /> Get Free API Keys →
          </Link>
        </div>
      </div>
    </div>
  );
}
