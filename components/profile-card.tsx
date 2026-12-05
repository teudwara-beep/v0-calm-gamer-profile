"use client";

import { useEffect, useRef, type RefObject } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { siteConfig } from "@/lib/config";
import { DiscordPresence } from "./discord-presence";
import { DiscordDisplayName } from "./discord-display-name";
import { SocialLinks } from "./social-icons";
import { useLanyard } from "@/hooks/use-lanyard";
import { User } from "lucide-react";
import styles from "./profile-card.module.css";

const statusColors = {
  online: "bg-emerald-400",
  idle: "bg-amber-400",
  dnd: "bg-rose-400",
  offline: "bg-muted-foreground",
} as const;

export function ProfileCard({ audioRef }: { audioRef: RefObject<HTMLAudioElement | null> }) {
  const starRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    let glint: Animation | undefined;
    const lightStar = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      glint?.cancel();
      glint = starRef.current?.animate([
        { opacity: 0.65, scale: "1" },
        { opacity: 1, scale: "1.65", offset: 0.42 },
        { opacity: 0.65, scale: "1" },
      ], { duration: 1100, easing: "ease-in-out" });
    };
    if (!audio.paused) lightStar();
    audio.addEventListener("play", lightStar);
    return () => {
      audio.removeEventListener("play", lightStar);
      glint?.cancel();
    };
  }, [audioRef]);

  const { profile, socials } = siteConfig;
  const { data, avatarUrl, decorationUrl, status, loading } = useLanyard();
  const discordUser = data?.discord_user;
  const displayName = discordUser?.global_name?.trim() || discordUser?.username || profile.username;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, ease: "easeOut" }}
      className={`relative w-full ${styles.perspective}`}
    >
      <article className={styles.card}>
        <div aria-hidden="true" className={styles.backPlate} />
        <div aria-hidden="true" className={styles.surface}>
          <video autoPlay loop muted playsInline poster="/card-bg.webp" className={styles.cardVideo}>
            <source src="/card-bg.mp4" type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
          </video>
          <div className={styles.glassTint} />
          <div className={styles.horizon} />
          <div className={styles.afterglow}><span ref={starRef} /></div>
          <div className={styles.reflection} />
          <div className={styles.edgeSweep} />
        </div>

        <div className={styles.content}>
          <header className={styles.identity}>
            <div className={styles.avatar}>
              <span aria-hidden="true" className={`${styles.orbit} ${styles.orbitBack}`} />
              <div className={styles.portrait}>
                {avatarUrl && !loading ? (
                  <Image
                    src={avatarUrl}
                    alt={displayName}
                    fill
                    className="object-cover"
                    priority
                    unoptimized
                  />
                ) : (
                  <User aria-hidden="true" className="h-9 w-9 text-lavender/65" />
                )}
              </div>
              <span aria-hidden="true" className={`${styles.orbit} ${styles.orbitFront}`} />
              {decorationUrl && !loading && (
                <div className="pointer-events-none absolute -inset-3 z-3">
                  <img
                    key={decorationUrl}
                    src={decorationUrl}
                    alt=""
                    className="h-full w-full object-contain"
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                </div>
              )}
              <span
                role="img"
                aria-label={loading ? "Loading Discord status" : `Discord status: ${status}`}
                className={`absolute right-0.5 bottom-1 z-4 size-4 rounded-full border-2 border-[#211e32] ${statusColors[status]}`}
              />
            </div>
            <div className="min-w-0 pb-1">
              <DiscordDisplayName name={displayName} appearance={discordUser?.display_name_styles} />
              <p className="mt-1 text-[10px] tracking-[0.18em] text-[#c9c4d6] uppercase">Gamer Profile</p>
            </div>
          </header>
          <p className="text-pretty text-sm leading-relaxed text-[#edeaf4]">{profile.bio}</p>
          <DiscordPresence />
          <SocialLinks socials={socials} />
        </div>
      </article>
    </motion.div>
  );
}
