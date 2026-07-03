"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [isTouch, setIsTouch] = useState(true);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // The ring lags behind the dot — that lag is the "premium" feel
  const ringX = useSpring(mouseX, { stiffness: 180, damping: 24, mass: 0.4 });
  const ringY = useSpring(mouseY, { stiffness: 180, damping: 24, mass: 0.4 });

  useEffect(() => {
    // Only activate on pointer devices (not touch screens)
    if (window.matchMedia("(pointer: coarse)").matches) return;
    setIsTouch(false);

    // Hide the native cursor while our custom one is active
    document.body.classList.add("custom-cursor-active");

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);
    };

    const onOver = (e: MouseEvent) => {
      const el = (e.target as Element).closest(
        'button, a, input[type="range"], select, label, [role="button"], [role="slider"]'
      );
      setHovered(!!el);
    };

    const onDown = () => setClicked(true);
    const onUp = () => setClicked(false);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (isTouch) return null;

  return (
    <>
      {/* Outer ring — follows with spring lag */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9998] rounded-full border border-honey"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          width: hovered ? 44 : clicked ? 18 : 30,
          height: hovered ? 44 : clicked ? 18 : 30,
          opacity: visible ? 1 : 0,
          backgroundColor: hovered
            ? "rgba(232,163,61,0.12)"
            : "transparent",
          borderColor: hovered ? "#C9851F" : "#E8A33D",
        }}
        transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
      />

      {/* Inner dot — follows mouse exactly, no lag */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full bg-honey"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
          width: 6,
          height: 6,
        }}
        animate={{
          opacity: hovered ? 0 : visible ? 1 : 0,
          scale: clicked ? 0.4 : 1,
        }}
        transition={{ duration: 0.1 }}
      />
    </>
  );
}
