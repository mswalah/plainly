"use client";

import { motion } from "framer-motion";

export default function LoadingSkeleton({ contrastMode }: { contrastMode: boolean }) {
  const shimmerBase = contrastMode
    ? "bg-[#1e2226]"
    : "bg-ink/5";

  const shimmerHighlight = contrastMode
    ? "via-[#2a2f35]"
    : "via-white/60";

  return (
    <div className="w-full mt-6" aria-live="polite" aria-label="Simplifying your text…">
      {/* Labels */}
      <div className="flex items-center justify-between mb-2 px-1">
        <span className={`text-xs font-mono uppercase tracking-wide ${contrastMode ? "text-[#9a968c]" : "text-inkSoft"}`}>
          Original
        </span>
        <span className={`text-xs font-mono uppercase tracking-wide ${contrastMode ? "text-[#9a968c]" : "text-inkSoft"}`}>
          Plain language
        </span>
      </div>

      {/* Skeleton panel */}
      <div
        className={`relative w-full rounded-xl border overflow-hidden ${
          contrastMode ? "border-[#34383d]" : "border-line bg-white"
        }`}
        style={{ height: 320 }}
      >
        {/* Shimmer sweep */}
        <motion.div
          className={`absolute inset-0 bg-gradient-to-r from-transparent ${shimmerHighlight} to-transparent`}
          initial={{ x: "-100%" }}
          animate={{ x: "200%" }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.3 }}
        />

        {/* Fake text lines */}
        <div className="p-6 space-y-3">
          {[90, 75, 85, 60, 80, 70, 55, 78].map((w, i) => (
            <motion.div
              key={i}
              className={`h-3.5 rounded-full ${shimmerBase}`}
              style={{ width: `${w}%` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.04 }}
            />
          ))}
        </div>

        {/* Divider line — where the slider handle will sit */}
        <div
          className={`absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] ${
            contrastMode ? "bg-[#34383d]" : "bg-line"
          }`}
        />

        {/* Fake handle */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 ${
            contrastMode ? "bg-[#0b0d0f] border-honey/40" : "bg-white border-honey/40"
          }`}
        />

        {/* Pulsing "thinking" label */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2">
          <motion.p
            className={`text-xs font-mono tracking-wide ${contrastMode ? "text-[#9a968c]" : "text-inkSoft"}`}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            Making it plain…
          </motion.p>
        </div>
      </div>

      {/* Fake range input */}
      <div className={`w-full mt-3 h-1.5 rounded-full ${shimmerBase}`} />
    </div>
  );
}
