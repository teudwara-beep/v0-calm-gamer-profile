"use client";

import { useEffect, useRef } from "react";
import styles from "./profile-sky-details.module.css";

export function SkyPlanet() {
  const mount = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    const desktop = window.matchMedia("(min-width: 64rem) and (hover: hover) and (pointer: fine)");
    let controller: AbortController | undefined;
    const sync = () => {
      controller?.abort();
      if (!desktop.matches) return;
      controller = new AbortController();
      const { signal } = controller;
      void import("./planet-renderer")
        .then(({ mountPlanet }) => { if (!signal.aborted) return mountPlanet(host, signal); })
        .catch(() => { /* The rendered poster also works without WebGL. */ });
    };
    sync();
    desktop.addEventListener("change", sync);
    return () => {
      desktop.removeEventListener("change", sync);
      controller?.abort();
    };
  }, []);

  return (
    <>
      <div ref={mount} className={styles.planetMount} />
      <span className={styles.planetHint} aria-hidden="true">
        <span>Drag to rotate</span><span>Arrow keys to rotate</span>
      </span>
    </>
  );
}
