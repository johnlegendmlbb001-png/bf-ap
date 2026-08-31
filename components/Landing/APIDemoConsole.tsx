"use client";

import { useState } from "react";
import { FiTerminal, FiCheck, FiCopy, FiPlay, FiShield, FiKey, FiCode, FiZap } from "react-icons/fi";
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
  -d '{
    "game": "mobile-legends",
    "itemId": "86-diamonds",
    "userId": "12345678",
    "zoneId": "1234"
  }'`,
      node: `import axios from "axios";

const res = await axios.post(
  "https://api.bluebuff.in/api/service/order",
  {
    game: "mobile-legends",
    itemId: "86-diamonds",
    userId: "12345678",
    zoneId: "1234",
  },
  { headers: { "x-api-key": "bb_live_98a7f439c2e01b7" } }
);
console.log(res.data);`,
      python: `import requests

url = "https://api.bluebuff.in/api/service/order"
headers = {"x-api-key": "bb_live_98a7f439c2e01b7"}
data = {
    "game": "mobile-legends",
    "itemId": "86-diamonds",
    "userId": "12345678",
    "zoneId": "1234"
}

r = requests.post(url, json=data, headers=headers)
print(r.json())`,
      php: `<?php
$ch = curl_init("https://api.bluebuff.in/api/service/order");
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => [
    "x-api-key: bb_live_98a7f439c2e01b7",
    "Content-Type: application/json"
  ],
  CURLOPT_POSTFIELDS => json_encode([
    "game" => "mobile-legends",
    "itemId" => "86-diamonds",
    "userId" => "12345678",
    "zoneId" => "1234"
  ])
]);
$res = curl_exec($ch);
curl_close($ch);
echo $res;`
    },
    response: `{
  "success": true,
  "status": "COMPLETED",
  "orderId": "BB-ORD-984210",
  "delivery": "INSTANT",
  "game": "Mobile Legends: Bang Bang",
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
  -d '{
    "game": "mobile-legends",
    "userId": "12345678",
    "zoneId": "1234"
  }'`,
      node: `import axios from "axios";

const res = await axios.post(
  "https://api.bluebuff.in/api/service/validate",
  {
    game: "mobile-legends",
    userId: "12345678",
    zoneId: "1234"
  },
  { headers: { "x-api-key": "bb_live_98a7f439c2e01b7" } }
);
console.log(res.data.username); // "MythicGlory_99"`,
      python: `import requests

url = "https://api.bluebuff.in/api/service/validate"
headers = {"x-api-key": "bb_live_98a7f439c2e01b7"}
data = {
    "game": "mobile-legends",
    "userId": "12345678",
    "zoneId": "1234"
}

r = requests.post(url, json=data, headers=headers)
print(r.json()["username"])`,
      php: `<?php
$ch = curl_init("https://api.bluebuff.in/api/service/validate");
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => [
    "x-api-key: bb_live_98a7f439c2e01b7",
    "Content-Type: application/json"
  ],
  CURLOPT_POSTFIELDS => json_encode([
    "game" => "mobile-legends",
    "userId" => "12345678",
    "zoneId" => "1234"
  ])
]);
$res = curl_exec($ch);
curl_close($ch);
echo $res;`
    },
    response: `{
  "success": true,
  "valid": true,
  "username": "MythicGlory_99",
  "region": "India / Asia",
  "game": "Mobile Legends",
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

const res = await axios.get(
  "https://api.bluebuff.in/api/service/balance",
  { headers: { "x-api-key": "bb_live_98a7f439c2e01b7" } }
);
console.log(res.data.balance);`,
      python: `import requests

url = "https://api.bluebuff.in/api/service/balance"
headers = {"x-api-key": "bb_live_98a7f439c2e01b7"}

r = requests.get(url, headers=headers)
print(r.json())`,
      php: `<?php
$ch = curl_init("https://api.bluebuff.in/api/service/balance");
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_HTTPHEADER => ["x-api-key: bb_live_98a7f439c2e01b7"]
]);
$res = curl_exec($ch);
curl_close($ch);
echo $res;`
    },
    response: `{
  "success": true,
  "balance": 25480.50,
  "currency": "INR",
  "tier": "RESELLER_PRO",
  "autoRecharge": "ENABLED",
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
    }, 450);
  };

  return (
    <div className="w-full max-w-full min-w-0 flex flex-col gap-3 relative">
      {/* IDE Container */}
      <div className="w-full max-w-full min-w-0 rounded-2xl bg-[#090b11] border border-white/15 shadow-2xl overflow-hidden font-mono text-xs backdrop-blur-xl">
        
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 bg-white/[0.04] border-b border-white/10 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex gap-1.5 flex-shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <span className="ml-1 text-[10px] sm:text-[11px] font-sans font-bold text-gray-300 flex items-center gap-1.5 truncate">
              <FiTerminal size={12} className="text-purple-400 flex-shrink-0" /> api.bluebuff.in
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-[8.5px] sm:text-[9px] font-sans font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              200 OK • {selectedEndpoint.latency}
            </span>
          </div>
        </div>

        {/* Endpoint Selector Tabs */}
        <div 
          className="flex border-b border-white/10 bg-black/60 overflow-x-auto no-scrollbar max-w-full"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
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

        {/* Language Tabs & Actions Bar */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-white/[0.02] border-b border-white/5 text-[9.5px] font-sans">
          <div className="flex items-center gap-1">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                onClick={() => setLang(l.id)}
                className={`px-2 py-0.5 rounded transition-colors font-medium ${
                  lang === l.id
                    ? "bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-gray-300 hover:text-white transition-all text-[9px] font-sans active:scale-95"
            >
              {copied ? <FiCheck className="text-emerald-400" size={11} /> : <FiCopy size={11} />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              onClick={handleTestCall}
              disabled={isRunning}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500 text-black font-sans font-black hover:bg-emerald-400 active:scale-95 transition-all text-[9px] shadow-sm shadow-emerald-500/30"
            >
              <FiPlay size={9} fill="currentColor" />
              {isRunning ? "Sending..." : "Test Call"}
            </button>
          </div>
        </div>

        {/* Code Snippet Body */}
        <div className="p-3.5 bg-[#06080e] min-h-[160px] relative w-full max-w-full min-w-0 overflow-hidden">
          <div 
            className="w-full max-w-full min-w-0 overflow-x-auto no-scrollbar"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <pre className="text-gray-300 leading-relaxed text-[10px] sm:text-[10.5px] font-mono py-1 max-w-full">
              <code>{currentCode}</code>
            </pre>
          </div>

          {/* Response Payload Box */}
          <div className="mt-3 pt-2.5 border-t border-white/10 min-w-0">
            <div className="flex items-center justify-between text-[8.5px] font-sans font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              <span className="flex items-center gap-1 text-emerald-400">
                <FiZap size={10} /> Live Output
              </span>
              <span className="text-gray-500">application/json</span>
            </div>
            <div 
              className="p-2.5 rounded-xl bg-black/80 border border-emerald-500/25 text-emerald-300 font-mono text-[9px] sm:text-[9.5px] overflow-x-auto no-scrollbar max-w-full min-w-0 shadow-inner"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {isRunning ? (
                <div className="text-gray-400 py-1 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Executing API Request on cluster [in-mumbai-01]...
                </div>
              ) : showResponse ? (
                <pre className="max-w-full leading-relaxed"><code>{selectedEndpoint.response}</code></pre>
              ) : null}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="px-3.5 py-2.5 bg-black/90 border-t border-white/10 flex items-center justify-between text-[9px] sm:text-[10px] font-sans text-gray-400">
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <FiShield size={11} /> Enterprise 99.99% Uptime
          </span>
          <Link
            href="/dashboard/digital-gametopup/api-keys"
            className="text-purple-400 hover:text-purple-300 font-black flex items-center gap-1 transition-colors"
          >
            <FiKey size={11} /> Generate Live API Keys →
          </Link>
        </div>

      </div>
    </div>
  );
}
