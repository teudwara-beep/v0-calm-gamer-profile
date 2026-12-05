"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { TouchEvent, WheelEvent } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/lib/config";
function TypingText({ text, delay = 0, speed = 80 }: { text: string; delay?: number; speed?: number }) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const startTimer = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(startTimer);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    setDisplayed("");
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [started, text, speed]);

  return (
    <span>
      {displayed}
      {displayed.length < text.length && (
        <span className="animate-pulse opacity-60">|</span>
      )}
    </span>
  );
}
interface LandingScreenProps {
  onEnter: () => void;
}

const swipeThreshold = 48;

export function LandingScreen({ onEnter }: LandingScreenProps) {
  const entered = useRef(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const enter = useCallback(() => {
    if (entered.current) return;
    entered.current = true;
    onEnter();
  }, [onEnter]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        enter();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [enter]);

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (!event.ctrlKey && event.deltaY > Math.abs(event.deltaX)) enter();
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch || event.touches.length > 0) return;

    const distance = start.y - touch.clientY;
    if (distance >= swipeThreshold && distance > Math.abs(start.x - touch.clientX)) enter();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -9 }}
      transition={{ duration: 0.55, ease: "easeInOut" }}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => { touchStart.current = null; }}
      style={{ touchAction: "pan-x pinch-zoom" }}
      className="fixed inset-0 z-20 flex flex-col items-center justify-center px-6"
    >
      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 1, ease: "easeOut" }}
        className="relative text-center space-y-6"
      >
        {/* Label */}
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="text-[10px] text-white/35 tracking-[0.5em] uppercase"
        >
          welcome to
        </motion.p>

        {/* Name */}
        <motion.h1
          initial={{ opacity: 0, letterSpacing: "0.6em", y: 10 }}
          animate={{ opacity: 1, letterSpacing: "0.2em", y: 0 }}
          transition={{ delay: 0.7, duration: 1.4, ease: "easeOut" }}
          className="text-5xl sm:text-6xl md:text-7xl font-extralight text-white/95 tracking-widest"
          style={{ textShadow: "0 0 40px rgba(255,255,255,0.15), 0 2px 20px rgba(0,0,0,0.5)" }}
        >
          {siteConfig.profile.username}
        </motion.h1>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 1.1, duration: 1.2 }}
          aria-hidden="true"
          className="relative mx-auto h-px w-24 bg-gradient-to-r from-transparent via-[#e1cad9]/60 to-transparent"
        >
          <span className="absolute top-1/2 left-1/2 size-1 -translate-1/2 rotate-45 bg-[#e9dbe6] shadow-[0_0_8px_1px_#d0badb80]" />
        </motion.div>

        {/* Tagline - Typing animation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.8 }}
          className="mx-auto max-w-xs text-xs font-light tracking-[0.21em] text-[#e4dbe9]/85 sm:text-sm"
          style={{ textShadow: "0 1px 10px rgba(0,0,0,0.8)" }}
        >
          <TypingText text={siteConfig.profile.tagline} delay={1500} speed={80} />
        </motion.div>

        {/* Button */}
        <motion.button
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.7, duration: 0.7 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={enter}
          className="group relative mt-6 inline-flex items-center gap-4 rounded-full border border-lavender/35 bg-[#17192b]/60 px-7 py-3 text-[11px] font-medium tracking-[0.22em] text-[#e3daef] uppercase backdrop-blur-md transition-colors duration-300 hover:border-lavender/60 hover:bg-[#25213a]/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lavender"
          style={{ boxShadow: "0 0 30px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.08)" }}
        >
          Enter Profile
          <ArrowRight aria-hidden="true" size={14} strokeWidth={1.5} className="text-[#c9bfdf] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
        </motion.button>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1.5 }}
        className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <motion.div
          animate={{ y: [0, 8, 0], opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-8 bg-gradient-to-b from-white/40 to-transparent"
        />
        <span className="text-[9px] text-white/25 tracking-[0.4em] uppercase">scroll</span>
      </motion.div>
    </motion.div>
  );
}
