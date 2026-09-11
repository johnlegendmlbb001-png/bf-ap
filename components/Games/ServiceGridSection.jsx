"use client";

import Image from "next/image";
import Link from "next/link";
import { FiZap } from "react-icons/fi";

export default function ServiceGridSection({
  title,
  total,
  items,
  hrefPrefix,
  showCategory = true,
  ctaText = "View Details"
}) {
  if (!items?.length) return null;

  return (
    <div className="w-full">
      {/* GRID SYSTEM (Match GameCardGrid) */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2 md:gap-4">
        {items.map((item) => (
          <div key={item.slug} className="h-full">
            <Link
              href={`${hrefPrefix}/${item.slug}`}
              className="group block outline-none"
            >
              {/* IMAGE CONTAINER */}
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[var(--card)] border border-[var(--border)] group-hover:border-[var(--muted)]/50 transition-colors">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 33vw, (max-width: 1200px) 20vw, 15vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* CATEGORY & MANUAL BADGES */}
                <div className="absolute top-1.5 left-1.5 right-1.5 z-20 flex justify-between items-start gap-1">
                  {showCategory && item.category && (
                    <span className="text-[9px] font-medium tracking-tight px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-white">
                      {item.category}
                    </span>
                  )}
                  {item.isManual && (
                    <span className="text-[9px] font-medium tracking-tight px-1.5 py-0.5 rounded bg-amber-500/90 text-white ml-auto flex items-center gap-0.5">
                      <FiZap size={9} />
                      Manual
                    </span>
                  )}
                </div>
              </div>

              {/* CONTENT */}
              <div className="pt-1.5 px-0.5">
                <h3 className="text-xs font-medium leading-snug line-clamp-2 transition-colors text-[var(--foreground)] group-hover:text-[var(--accent)]" title={item.name}>
                  {item.name}
                </h3>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

