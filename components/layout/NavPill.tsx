"use client";

import { motion } from "motion/react";
import { spring } from "@/lib/motion";

/**
 * The sliding active-link background. Loaded lazily and only at >= 768px
 * (where the pill nav is visible), so Motion never enters the mobile bundle.
 */
export default function NavPill() {
  return (
    <motion.span
      layoutId="nav-active"
      transition={spring.navPill}
      className="absolute inset-0 rounded-full bg-surface-2"
      aria-hidden="true"
    />
  );
}
