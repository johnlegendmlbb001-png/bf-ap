import React from "react";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  rounded?: "rounded" | "rounded-md" | "rounded-lg" | "rounded-xl" | "rounded-full" | string;
}

export function Skeleton({
  className = "h-3 w-16",
  rounded = "rounded",
  ...props
}: SkeletonProps) {
  return (
    <div
      className={`bg-[var(--background)] ${rounded} animate-pulse ${className}`}
      {...props}
    />
  );
}

interface SkeletonRowProps {
  widths?: string[];
  height?: string;
  className?: string;
  itemClassName?: string;
}

export function SkeletonRow({
  widths = ["w-16", "w-28", "w-24", "w-16", "w-12"],
  height = "h-3",
  itemClassName = "",
}: SkeletonRowProps) {
  return (
    <>
      {widths.map((w, idx) => (
        <Skeleton
          key={idx}
          className={`${height} ${w} ${itemClassName}`}
        />
      ))}
    </>
  );
}

export default Skeleton;
