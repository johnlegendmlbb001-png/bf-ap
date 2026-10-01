"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "@/hooks/useTheme";
import { QRCodeCanvas } from "qrcode.react";
import {
  FiInstagram,
  FiTwitter,
  FiLinkedin,
  FiHeart,
  FiChevronUp,
  FiShield,
  FiExternalLink
} from "react-icons/fi";

const BRAND = process.env.NEXT_PUBLIC_BRAND_NAME || "API.BLUEBUFF.IN";
const TRUSTPILOT_URL = "https://www.trustpilot.com/evaluate/bluebuff.in";

const FOOTER_LINKS = [
  {
    title: "Platform",
    links: [
      { label: "Home", href: "/" },
      { label: "Games & Rates", href: "/games" },
      { label: "API Documentation", href: "/api-docs.html" },
      { label: "Custom Services", href: "/services" },
    ],
  },
  {
    title: "Developer",
    links: [
      { label: "Dashboard", href: "/dashboard" },
      { label: "API Keys", href: "/dashboard/digital-gametopup/api-keys" },
      { label: "Wallet Recharge", href: "/dashboard/digital-gametopup/wallet" },
    ],
  },
  {
    title: "Legal & Help",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms-and-conditions" },
      { label: "Refund Policy", href: "/refund-policy" },
      { label: "Contact Support", href: "/contact" },
    ],
  },
];

const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com/bluebuff.in", icon: FiInstagram },
  { label: "Twitter", href: "https://x.com/tk_dev_", icon: FiTwitter },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/bluebuffesports", icon: FiLinkedin },
];

export default function Footer() {
  const theme = useTheme();
  const logoSrc = theme === "light" ? "/bb-api-logo-light.png" : "/bb-api-logo.png";
  const pathname = usePathname();
  if (pathname?.startsWith("/owner-panal")) {
    return null;
  }

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="relative mt-2 bg-[var(--background)] border-t border-[var(--border)] pt-8 pb-4 overflow-hidden">
      {/* Subtle Ambient Lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--accent)]/20 to-transparent" />
      <div className="absolute bottom-0 left-[10%] w-[30%] h-[100px] bg-[var(--accent)]/5 rounded-full blur-[90px] pointer-events-none" />

      <div className="max-w-7xl w-full px-6 lg:px-12 xl:px-16 mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-6">

          {/* BRAND BLOCK */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="block space-y-2.5">
              <Link href="/" className="group inline-flex items-center gap-2.5">
                <Image
                  key={logoSrc}
                  src={logoSrc}
                  alt="BlueBuff API Logo"
                  width={34}
                  height={34}
                  className="w-8 h-8 object-contain drop-shadow-sm group-hover:scale-105 transition-transform"
                />
                <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight uppercase leading-none bg-gradient-to-r from-[var(--accent)] via-[var(--foreground)] to-[var(--accent)] bg-clip-text text-transparent group-hover:brightness-110 transition-all">
                  API.BLUEBUFF.IN
                </h2>
              </Link>

              {/* Product Badge Pill */}
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[9px] font-black uppercase tracking-wider text-[var(--accent)] shadow-sm">
                  <span>A PRODUCT FROM</span>
                  <a
                    href="https://bluebuff.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:brightness-125 transition-all text-blue-400"
                  >
                    BLUEBUFF.IN
                  </a>
                </div>
              </div>

              {/* Aggregator Description */}
              <p className="text-[11px] font-medium text-[var(--muted)] leading-relaxed max-w-[400px]">
                3rd-party game API service aggregator for automated top-ups, developer API keys, and digital gaming solutions.
              </p>
            </div>

            {/* Trustpilot Card - Compact */}
            <a
              href={TRUSTPILOT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:scale-[1.02] inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[var(--card)]/40 backdrop-blur-sm border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all group w-fit"
            >
              <div className="bg-white p-0.5 rounded-md shadow-sm group-hover:rotate-2 transition-transform flex-shrink-0">
                <QRCodeCanvas
                  value={TRUSTPILOT_URL}
                  size={26}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  level="Q"
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-0.5 text-[var(--accent)] mb-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <FiShield key={i} size={8} fill="currentColor" />
                  ))}
                </div>
                <span className="text-[7.5px] font-black uppercase tracking-widest text-[var(--muted)] whitespace-nowrap">
                  TRUSTED ON TRUSTPILOT <FiExternalLink className="inline mb-0.5 opacity-40" size={7} />
                </span>
              </div>
            </a>
          </div>

          {/* LINKS GRID - SYMMETRICAL */}
          <div className="md:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-4">
            {FOOTER_LINKS.map((section) => (
              <div key={section.title} className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-[1px] bg-[var(--accent)]/40 rounded-full" />
                  <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--accent)]/80 italic">
                    {section.title}
                  </h3>
                </div>
                <ul className="space-y-3">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-[10px] sm:text-[11px] font-bold uppercase italic tracking-wider text-[var(--muted)] hover:text-[var(--accent)] transition-all leading-none block hover:translate-x-1"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Mobile-only Find Us (fills the 4th grid slot next to Legal) */}
            <div className="md:hidden space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-[1px] bg-[var(--accent)]/40 rounded-full" />
                <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--accent)]/80 italic">
                  Find Us
                </h3>
              </div>
              <div className="flex items-center gap-2.5">
                {SOCIALS.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="hover:-translate-y-[3px] hover:scale-110 active:scale-90 w-9 h-9 rounded-xl bg-[var(--card)]/40 backdrop-blur-sm border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]/40 transition-all shadow-sm"
                  >
                    <Icon size={15} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* FIND US & ACTION BLOCK (Desktop) / ACTION BLOCK ONLY (Mobile) */}
          <div className="md:col-span-2 flex flex-col items-end gap-8 mt-4 md:mt-0">
            <div className="hidden md:block space-y-4 md:text-right">
              <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--accent)]/80 italic">
                Find Us
              </h3>
              <div className="flex items-center justify-start md:justify-end gap-2.5">
                {SOCIALS.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="hover:-translate-y-[3px] hover:scale-110 active:scale-90 w-9 h-9 rounded-xl bg-[var(--card)]/40 backdrop-blur-sm border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]/40 transition-all shadow-sm"
                  >
                    <Icon size={15} />
                  </a>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* COPYRIGHT SUB-STRIP */}
        <div className="pt-3 border-t border-[var(--border)] text-center opacity-20">
          <span className="text-[8px] font-black uppercase tracking-[0.2em] italic">
            © {new Date().getFullYear()} {BRAND.toUpperCase()} • ALL RIGHTS RESERVED
          </span>
        </div>
      </div>
    </footer>
  );
}
