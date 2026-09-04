"use client";

import { useState } from "react";
import { FiTerminal, FiCheck, FiCopy, FiPlay, FiShield, FiKey, FiZap } from "react-icons/fi";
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
  -H "x-api-key: bb_live_98a7f439c2e01b7" \\
  -H "Content-Type: application/json" \\
  -d '{"game":"mobile-legends","itemId":"86-diamonds","userId":"12345678","zoneId":"1234"}'`,
      node: `import axios from "axios";

const res = await axios.post("https://api.bluebuff.in/api/service/order", {
  game: "mobile-legends", itemId: "86-diamonds", userId: "12345678", zoneId: "1234"
}, { headers: { "x-api-key": "bb_live_98a7f439c2e01b7" } });
console.log(res.data);`,
      python: `import requests

res = requests.post("https://api.bluebuff.in/api/service/order",
  json={"game": "mobile-legends", "itemId": "86-diamonds", "userId": "12345678", "zoneId": "1234"},
  headers={"x-api-key": "bb_live_98a7f439c2e01b7"}
)
print(res.json())`,
      php: `<?php
$ch = curl_init("https://api.bluebuff.in/api/service/order");
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => ["x-api-key: bb_live_98a7f439c2e01b7", "Content-Type: application/json"],
  CURLOPT_POSTFIELDS => json_encode(["game" => "mobile-legends", "itemId" => "86-diamonds", "userId" => "12345678", "zoneId" => "1234"])
]);
echo curl_exec($ch);`
    },
    response: `{
  "success": true,
  "status": "COMPLETED",
  "orderId": "BB-ORD-984210",
  "delivery": "INSTANT",
  "game": "Mobile Legends",
  "amount": 140.00,
  "currency": "INR",
  "newBalance": 25340.50
}`
  },
  {
    id: "validate",
    method: "POST",
    label: "Player Check",
    path: "/api/service/validate",
    latency: "320ms",
    snippets: {
      curl: `curl -X POST "https://api.bluebuff.in/api/service/validate" \\
  -H "x-api-key: bb_live_98a7f439c2e01b7" \\
  -H "Content-Type: application/json" \\
  -d '{"game":"mobile-legends","userId":"12345678","zoneId":"1234"}'`,
      node: `import axios from "axios";

const res = await axios.post("https://api.bluebuff.in/api/service/validate", {
  game: "mobile-legends", userId: "12345678", zoneId: "1234"
}, { headers: { "x-api-key": "bb_live_98a7f439c2e01b7" } });
console.log(res.data.username); // "MythicGlory_99"`,
      python: `import requests

res = requests.post("https://api.bluebuff.in/api/service/validate",
  json={"game": "mobile-legends", "userId": "12345678", "zoneId": "1234"},
  headers={"x-api-key": "bb_live_98a7f439c2e01b7"}
)
print(res.json()["username"])`,
      php: `<?php
$ch = curl_init("https://api.bluebuff.in/api/service/validate");
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => ["x-api-key: bb_live_98a7f439c2e01b7", "Content-Type: application/json"],
  CURLOPT_POSTFIELDS => json_encode(["game" => "mobile-legends", "userId" => "12345678", "zoneId" => "1234"])
]);
echo curl_exec($ch);`
    },
    response: `{
  "success": true,
  "valid": true,
  "username": "MythicGlory_99",
  "region": "India / Asia",
  "zoneId": "1234"
}`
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
      node: `import axios from "axios";

const res = await axios.get("https://api.bluebuff.in/api/service/balance", {
  headers: { "x-api-key": "bb_live_98a7f439c2e01b7" }
});
console.log(res.data.balance);`,
      python: `import requests

res = requests.get("https://api.bluebuff.in/api/service/balance",
  headers={"x-api-key": "bb_live_98a7f439c2e01b7"}
)
print(res.json()["balance"])`,
      php: `<?php
$ch = curl_init("https://api.bluebuff.in/api/service/balance");
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_HTTPHEADER => ["x-api-key: bb_live_98a7f439c2e01b7"]
]);
echo curl_exec($ch);`
    },
    response: `{
  "success": true,
  "balance": 25480.50,
  "currency": "INR",
  "tier": "RESELLER_PRO",
  "discountTier": "5.0%"
}`
  }
];

const LANGUAGES: { id: Lang; label: string }[] = [
  { id: "curl", label: "cURL" },
  { id: "node", label: "Node.js" },
  { id: "python", label: "Python" },
  { id: "php", label: "PHP" },
];

export default function APIDemoConsole() {
  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointDef>(ENDPOINTS[0]);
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
    }, 400);
  };

  return (
    <div className="w-full max-w-full min-w-0 flex flex-col gap-2 relative">
      {/* IDE Container */}
      <div className="w-full max-w-full min-w-0 rounded-xl sm:rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-xl overflow-hidden font-mono text-xs backdrop-blur-xl transition-colors duration-300">
        
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-3 sm:px-3.5 py-1.5 sm:py-2 bg-[var(--foreground)]/[0.03] border-b border-[var(--border)] min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex gap-1.5 flex-shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <span className="ml-1 text-[10px] sm:text-[11px] font-sans font-bold text-[var(--foreground)] flex items-center gap-1.5 truncate">
              <FiTerminal size={12} className="text-[var(--accent)] flex-shrink-0" /> api.bluebuff.in
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-[8.5px] sm:text-[9px] font-sans font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              200 OK • {selectedEndpoint.latency}
            </span>
          </div>
        </div>

        {/* Endpoint Selector Tabs */}
        <div 
          className="flex border-b border-[var(--border)] bg-[var(--background)]/60 overflow-x-auto no-scrollbar max-w-full"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {ENDPOINTS.map((ep) => (
            <button
              key={ep.id}
              onClick={() => setSelectedEndpoint(ep)}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-left border-r border-[var(--border)] transition-all text-[9.5px] sm:text-[10px] font-sans shrink-0 ${
                selectedEndpoint.id === ep.id
                  ? "bg-[var(--card)] text-[var(--foreground)] font-bold border-b-2 border-b-[var(--accent)]"
                  : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/[0.03]"
              }`}
            >
              <span className={`px-1 py-0.5 rounded text-[7.5px] font-black tracking-tight ${
                ep.method === "POST" 
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" 
                  : "bg-blue-500/15 text-blue-600 dark:text-blue-400"
              }`}>
                {ep.method}
              </span>
              <span>{ep.label}</span>
            </button>
          ))}
        </div>

        {/* Language Tabs & Actions Bar */}
        <div className="flex items-center justify-between px-2.5 sm:px-3 py-1 bg-[var(--foreground)]/[0.015] border-b border-[var(--border)] text-[9px] sm:text-[9.5px] font-sans">
          <div className="flex items-center gap-1">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                onClick={() => setLang(l.id)}
                className={`px-2 py-0.5 rounded-md transition-colors font-semibold ${
                  lang === l.id
                    ? "bg-[var(--accent)]/15 text-[var(--accent)] font-bold border border-[var(--accent)]/30"
                    : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/[0.04]"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--foreground)]/[0.04] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/[0.08] transition-all text-[8.5px] sm:text-[9px] font-sans active:scale-95"
            >
              {copied ? <FiCheck className="text-emerald-500" size={10} /> : <FiCopy size={10} />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              onClick={handleTestCall}
              disabled={isRunning}
              className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500 text-white dark:text-black font-sans font-bold hover:bg-emerald-400 active:scale-95 transition-all text-[8.5px] sm:text-[9px] shadow-sm shadow-emerald-500/30"
            >
              <FiPlay size={8.5} fill="currentColor" />
              {isRunning ? "Sending..." : "Test Call"}
            </button>
          </div>
        </div>

        {/* Code Snippet Body */}
        <div className="p-2.5 sm:p-3 bg-[var(--background)]/80 dark:bg-[#07090e] relative w-full max-w-full min-w-0 overflow-hidden">
          <div 
            className="w-full max-w-full min-w-0 overflow-x-auto no-scrollbar"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <pre className="text-[var(--foreground)]/90 font-mono text-[9px] sm:text-[10px] leading-relaxed max-w-full">
              <code>{currentCode}</code>
            </pre>
          </div>

          {/* Response Payload Box */}
          <div className="mt-2 pt-2 border-t border-[var(--border)] min-w-0">
            <div className="flex items-center justify-between text-[8px] sm:text-[8.5px] font-sans font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <FiZap size={10} /> Live Output
              </span>
              <span className="text-[var(--muted)] opacity-75">application/json</span>
            </div>
            <div 
              className="p-2 rounded-lg bg-[var(--card)] dark:bg-black/60 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono text-[8.5px] sm:text-[9px] leading-relaxed overflow-x-auto no-scrollbar max-w-full min-w-0 shadow-inner"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {isRunning ? (
                <div className="text-[var(--muted)] py-0.5 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Executing API Request on cluster [in-mumbai-01]...
                </div>
              ) : showResponse ? (
                <pre className="max-w-full leading-relaxed"><code>{selectedEndpoint.response}</code></pre>
              ) : null}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="px-3 py-1.5 sm:py-2 bg-[var(--foreground)]/[0.02] border-t border-[var(--border)] flex items-center justify-between text-[8.5px] sm:text-[9.5px] font-sans text-[var(--muted)]">
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
            <FiShield size={11} /> Enterprise 99.99% Uptime
          </span>
          <Link
            href="/dashboard/digital-gametopup/api-keys"
            className="text-[var(--accent)] hover:underline font-black flex items-center gap-1 transition-colors"
          >
            <FiKey size={11} /> Generate Live API Keys →
          </Link>
        </div>

      </div>
    </div>
  );
}
