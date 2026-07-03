"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { GripVertical } from "lucide-react";

interface ClaritySliderProps {
  original: string;
  plain: string;
  fontSizeStep: number;
  dyslexicFont: boolean;
  contrastMode: boolean;
}

export default function ClaritySlider({
  original,
  plain,
  fontSizeStep,
  dyslexicFont,
  contrastMode,
}: ClaritySliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  // useMotionValue bypasses React re-renders on every mousemove — this is
  // what makes the drag feel instant and smooth instead of choppy.
  const rawX = useMotionValue(50);
  const springX = useSpring(rawX, { stiffness: 600, damping: 42, mass: 0.25 });

  // Derived animated values — no re-renders, all GPU-composited
  const clipPath = useTransform(springX, (v) => `inset(0 0 0 ${v}%)`);
  const handleLeft = useTransform(springX, (v) => `${v}%`);

  // Keep the range input in sync (it needs React state for controlled input)
  const [rangeValue, setRangeValue] = useState(50);

  const updatePosition = useCallback(
    (clientX: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(100, Math.max(0, pct));
      rawX.set(clamped);
      setRangeValue(clamped);
    },
    [rawX]
  );

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      updatePosition(clientX);
    };
    const onUp = () => setDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchend", onUp);
    };
  }, [dragging, updatePosition]);

  const fontSizeClass =
    ["text-sm", "text-base", "text-lg", "text-xl"][fontSizeStep] ?? "text-base";
  const fontFamilyClass = dyslexicFont ? "font-dyslexic" : "font-body";

  return (
    <div className="w-full">
      {/* Column labels */}
      <div className="flex items-center justify-between mb-2 px-1">
        <span
          className={`text-xs font-mono uppercase tracking-wide ${
            contrastMode ? "text-[#9a968c]" : "text-inkSoft"
          }`}
        >
          Original
        </span>
        <span
          className={`text-xs font-mono uppercase tracking-wide ${
            contrastMode ? "text-[#9a968c]" : "text-inkSoft"
          }`}
        >
          Plain language
        </span>
      </div>

      {/* Fixed-height container — height is what gives the inner panels
          a real pixel dimension to scroll within */}
      <div
        ref={containerRef}
        className={`relative rounded-xl border overflow-hidden select-none ${
          contrastMode ? "border-[#34383d]" : "border-line bg-white"
        }`}
        style={{ height: 320 }}
        role="group"
        aria-label="Drag the handle to compare original and simplified text"
      >
        {/* ── ORIGINAL TEXT PANEL ──────────────────────────────────── */}
        <div
          className={`absolute inset-0 overflow-y-auto p-6 whitespace-pre-wrap leading-relaxed ${fontSizeClass} ${fontFamilyClass} ${
            contrastMode ? "text-[#9a968c]" : "text-inkSoft"
          }`}
        >
          {original || "Paste your text to see the original here."}
        </div>

        {/* ── PLAIN LANGUAGE PANEL (clipped, but full-size inside) ── */}
        {/* The motion wrapper clips visually but its layout is still inset-0,
            so the inner div gets real pixel dimensions and overflow-y-auto works */}
        <motion.div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath }}
          aria-hidden="true"
        >
          <div
            className={`absolute inset-0 overflow-y-auto p-6 whitespace-pre-wrap leading-relaxed ${fontSizeClass} ${fontFamilyClass} ${
              contrastMode ? "text-[#f8f7f3]" : "text-ink"
            }`}
            style={{ backgroundColor: contrastMode ? "#16191c" : "#fef9ee" }}
          >
            {plain || "Your plain-language version will appear here."}
          </div>
        </motion.div>

        {/* ── DRAG HANDLE ──────────────────────────────────────────── */}
        <motion.div
          className="absolute top-0 bottom-0 z-20"
          style={{ left: handleLeft }}
        >
          {/* Inner div does the -50% centering so we don't fight
              framer-motion over the transform property */}
          <div
            className="relative h-full flex items-center justify-center -translate-x-1/2 cursor-ew-resize"
            onMouseDown={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onTouchStart={() => setDragging(true)}
          >
            {/* Divider line */}
            <div
              className={`w-[2px] h-full absolute ${
                contrastMode ? "bg-[#f8f7f3]/20" : "bg-ink/10"
              }`}
            />
            {/* Handle button */}
            <motion.div
              className={`relative flex items-center justify-center w-8 h-8 rounded-full border-2 shadow-soft ${
                contrastMode
                  ? "bg-[#0b0d0f] border-honey"
                  : "bg-white border-honey"
              }`}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
            >
              <GripVertical size={14} className="text-honey" />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Range input — keyboard and screen-reader accessible fallback */}
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={rangeValue}
        onChange={(e) => {
          const v = Number(e.target.value);
          rawX.set(v);
          setRangeValue(v);
        }}
        aria-label="Slide to compare original and plain-language text"
        className="w-full mt-3 accent-honey"
      />
    </div>
  );
}
