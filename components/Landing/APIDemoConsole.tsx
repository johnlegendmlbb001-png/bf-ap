"use client";

import { useState } from "react";
import { FiTerminal, FiCheck, FiCopy, FiPlay, FiShield, FiKey } from "react-icons/fi";
import Link from "next/link";

const ENDPOINTS = [
  {
    id: "order",
    method: "POST",
    label: "Create Order",
    path: "/api/service/order",
    code: `curl -X POST "https://api.bluebuff.in/api/service/order" \\
  -H "x-api-key: bb_live_98a7f439c2e01b7" \\
  -H "Content-Type: application/json" \\
  -d '{ "game": "mobile-legends", "itemId": "86-diamonds", "userId": "12345678", "zoneId": "1234" }'`,
    response: `{ "success": true, "status": "PROCESSING", "orderId": "BB-ORD-984210", "delivery": "INSTANT" }`
  },
  {
    id: "validate",
    method: "POST",
    label: "Player Check",
    path: "/api/service/validate",
    code: `curl -X POST "https://api.bluebuff.in/api/service/validate" \\
  -H "x-api-key: bb_live_98a7f439c2e01b7" \\
  -H "Content-Type: application/json" \\
  -d '{ "game": "mobile-legends", "userId": "12345678", "zoneId": "1234" }'`,
    response: `{ "success": true, "valid": true, "username": "MythicGlory_99", "game": "Mobile Legends" }`
  },
  {
    id: "balance",
    method: "GET",
    label: "Wallet Balance",
    path: "/api/service/balance",
    code: `curl -X GET "https://api.bluebuff.in/api/service/balance" \\
  -H "x-api-key: bb_live_98a7f439c2e01b7"`,
    response: `{ "success": true, "balance": 25480.50, "currency": "INR", "tier": "RESELLER_PRO" }`
  }
];

export default function APIDemoConsole() {
  const [selectedEndpoint, setSelectedEndpoint] = useState(ENDPOINTS[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [showResponse, setShowResponse] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedEndpoint.code);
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
    <div className="w-full max-w-full overflow-hidden flex flex-col gap-3 relative">
      {/* Compact IDE Terminal Container */}
      <div className="w-full max-w-full rounded-2xl bg-[#0b0d14] border border-white/15 shadow-xl overflow-hidden font-mono text-xs">
        
        {/* Compact Window Header */}
        <div className="flex items-center justify-between px-3 py-2 bg-white/[0.04] border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <span className="ml-1.5 text-[10px] font-sans font-bold text-gray-300 flex items-center gap-1">
              <FiTerminal size={11} className="text-purple-400" /> api.bluebuff.in
            </span>
          </div>

          <span className="text-[9px] font-sans font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            200 OK • 1.2s
          </span>
        </div>

        {/* Endpoint Selector Tabs */}
        <div className="flex border-b border-white/10 bg-black/60 overflow-x-auto scrollbar-none">
          {ENDPOINTS.map((ep) => (
            <button
              key={ep.id}
              onClick={() => setSelectedEndpoint(ep)}
              className={`flex items-center gap-1.5 px-3 py-2 text-left border-r border-white/5 transition-all text-[10px] font-sans shrink-0 ${
                selectedEndpoint.id === ep.id
                  ? "bg-white/[0.1] text-white font-bold border-b-2 border-b-purple-400"
                  : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.03]"
              }`}
            >
              <span className={`px-1 py-0.5 rounded text-[7.5px] font-black ${
                ep.method === "POST" ? "bg-emerald-500/20 text-emerald-400" : "bg-blue-500/20 text-blue-400"
              }`}>
                {ep.method}
              </span>
              <span>{ep.label}</span>
            </button>
          ))}
        </div>

        {/* Compact Code Body */}
        <div className="p-3 bg-[#080a10] min-h-[150px] relative max-w-full overflow-hidden">
          <div className="flex items-center justify-end gap-1.5 mb-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-gray-300 hover:text-white transition-all text-[9px] font-sans"
            >
              {copied ? <FiCheck className="text-emerald-400" size={11} /> : <FiCopy size={11} />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              onClick={handleTestCall}
              disabled={isRunning}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500 text-black font-sans font-bold hover:bg-emerald-400 active:scale-95 transition-all text-[9px]"
            >
              <FiPlay size={9} fill="currentColor" />
              {isRunning ? "Testing..." : "Run Test"}
            </button>
          </div>

          <div className="w-full max-w-full overflow-x-auto">
            <pre className="text-gray-300 leading-normal text-[10px] font-mono py-1">
              <code>{selectedEndpoint.code}</code>
            </pre>
          </div>

          {/* Compact Output Box */}
          <div className="mt-2.5 pt-2 border-t border-white/10">
            <div className="text-[8.5px] font-sans font-bold uppercase tracking-wider text-gray-400 mb-1">
              Response Output
            </div>
            <div className="p-2 rounded-lg bg-black/80 border border-emerald-500/20 text-emerald-300 font-mono text-[9px] overflow-x-auto">
              {isRunning ? (
                <div className="text-gray-400 py-0.5">Executing API Request...</div>
              ) : showResponse ? (
                <pre><code>{selectedEndpoint.response}</code></pre>
              ) : null}
            </div>
          </div>
        </div>

        {/* Compact Bottom Bar */}
        <div className="px-3 py-2 bg-black/90 border-t border-white/10 flex items-center justify-between text-[9px] font-sans text-gray-400">
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <FiShield size={10} /> 99.99% Uptime
          </span>
          <Link
            href="/dashboard/digital-gametopup/api-keys"
            className="text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 underline"
          >
            <FiKey size={10} /> Get API Keys →
          </Link>
        </div>

      </div>
    </div>
  );
}
