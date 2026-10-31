import { GAME_ASSET_IMAGES, MEMBERSHIP_IMAGES } from "@/config/images";
import { GAME_SLUGS } from "@/config/games";
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

const storyData = [
  {
    id: 0,
    title: "Weekly Pass",
    badge: "Best",
    color: "#22c55e", // Green
    image: GAME_ASSET_IMAGES.WEEKLY_PASS,
    link: `/games/${GAME_SLUGS.MLBB}?type=weekly-pass`,
  },
  {
    id: 1,
    title: "Weekly Bundle",
    badge: "Hot",
    color: "#ff4d4d", // Red
    image: GAME_ASSET_IMAGES.WEEKLY_MONTHLY_BUNDLE,
    link: `/games/${GAME_SLUGS.MLBB_WEEKLY_BUNDLE}`,
  },
  {
    id: 2,
    title: "MLBB India",
    badge: "Live",
    color: "#22c55e", // Green
    image: GAME_ASSET_IMAGES.MLBB_MAIN,
    link: `/games/${GAME_SLUGS.MLBB}`,
  },
  {
    id: 3,
    title: "MLBB Double",
    badge: "New",
    color: "#3b82f6", // Blue
    image: GAME_ASSET_IMAGES.MLBB_DOUBLE,
    link: `/games/${GAME_SLUGS.MLBB_DOUBLE}`,
  },
  {
    id: 4,
    title: "MLBB Small",
    color: "#a855f7", // Purple
    image: GAME_ASSET_IMAGES.MLBB_SMALL,
    link: `/games/${GAME_SLUGS.MLBB_SMALL_PHP}`,
  },

  {
    id: 7,
    title: "Starlight",
    badge: "Hot",
    color: "#06b6d4", // Cyan
    image: GAME_ASSET_IMAGES.STARLIGHT,
    link: "/games/starlight-card-manual",
  },
  {
    id: 6,
    title: "Go VIP",
    badge: "VIP",
    color: "#ec4899", // Pink
    image: MEMBERSHIP_IMAGES.SILVER,
    link: "/games/membership/silver-membership",
  },
];

export default function StorySlider() {
  return (
    <section className="relative py-4 px-4">
      <div className="flex md:justify-center gap-3 md:gap-7 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory relative z-10">
        {storyData.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
          >
            <Link
              href={item.link}
              className="group relative flex flex-col items-center min-w-[72px] md:min-w-[82px] snap-center"
            >
              <div className="relative">
                {/* Clean Colored Ring (No Shadow, No Glow) */}
                <div
                  className="relative p-[2px] rounded-full transition-transform duration-500 group-hover:scale-105 z-10"
                  style={{
                    background: item.color || 'var(--accent)'
                  }}
                >
                  <div className="p-0.5 rounded-full bg-[var(--background)]">
                    <div className="relative w-[58px] h-[58px] md:w-[70px] md:h-[70px] rounded-full overflow-hidden">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 58px, 70px"
                        priority={item.id <= 4}
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                  </div>
                </div>

                {/* Status Badge (Flat Premium - No Shadow) */}
                {item.badge && (
                  <span
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[7.5px] md:text-[8px] font-bold text-white uppercase tracking-tight z-20 border border-[var(--background)]"
                    style={{ backgroundColor: item.color || "var(--accent)" }}
                  >
                    <span className="flex items-center gap-1.5">
                      {item.badge === "Live" && (
                        <span className="w-1 h-1 rounded-full bg-white" />
                      )}
                      {item.badge}
                    </span>
                  </span>
                )}
              </div>

              {/* Title - Flat & Clean */}
              <span className="mt-3 text-[8.5px] md:text-[9.5px] font-semibold text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors duration-300 tracking-tight text-center">
                {item.title}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
