"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

/** Shared shell for the Campaign Performance cards: icon + title + subtitle, optional controls, body. */
export default function CampaignCard({
  icon: Icon,
  title,
  subtitle,
  controls,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: React.ReactNode;
  controls?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-xl border border-border-subtle bg-surface"
    >
      <div className="flex flex-col gap-3 border-b border-border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Icon size={15} className="text-accent" />
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          </div>
          {subtitle && <p className="mt-0.5 max-w-3xl text-xs text-muted">{subtitle}</p>}
        </div>
        {controls}
      </div>
      {children}
    </motion.div>
  );
}

export const TH = "px-4 py-3 font-medium whitespace-nowrap";
export const TD = "px-4 py-2.5 whitespace-nowrap";
export const THEAD_ROW = "border-b border-border-subtle text-left text-xs uppercase tracking-wide text-muted";
export const TBODY_ROW = "border-b border-border-subtle/60 last:border-0";
