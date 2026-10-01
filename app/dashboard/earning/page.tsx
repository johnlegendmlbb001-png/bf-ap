"use client";

import AuthGuard from "../../../components/AuthGuard";
import { Users, Gift, ChevronRight, Coins } from "lucide-react";
import Link from "next/link";

const ITEMS = [
  {
    label: "Refer & Earn",
    href: "/dashboard/earning/referral",
    icon: Users,
    desc: "Invite friends & earn rewards on their top-ups"
  },
  {
    label: "Redeem Voucher",
    href: "/dashboard/earning/redeem",
    icon: Gift,
    desc: "Claim gift vouchers & promo code credits"
  },
];

export default function EarningPage() {
  return (
    <AuthGuard>
      <div className="max-w-4xl mx-auto space-y-6 py-4 sm:py-6">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
          <div>
            <h1 className="text-base sm:text-lg font-semibold text-foreground flex items-center gap-2">
              <Coins size={18} className="text-accent" />
              <span>Earning &amp; Rewards</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Grow your wallet balance through referral rewards and promo vouchers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {ITEMS.map((item) => (
            <Link 
              key={item.label} 
              href={item.href}
              className="group relative p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-accent/40 transition-all duration-200 shadow-xs flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all shrink-0">
                  <item.icon size={20} />
                </div>
                
                <div>
                  <h2 className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors">
                    {item.label}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
              
              <div className="w-8 h-8 rounded-xl bg-foreground/5 group-hover:bg-accent/10 flex items-center justify-center text-muted-foreground group-hover:text-accent transition-all shrink-0">
                <ChevronRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AuthGuard>
  );
}
