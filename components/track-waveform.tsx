"use client";

import { useEffect, useState, type RefObject } from "react";
import styles from "./music-player.module.css";

// Relative RMS levels from 54 equal-length sections of the site's Criminal recording.
const levels = [4, 4, 12, 14, 16, 17, 17, 17, 16, 16, 17, 16, 15, 18, 16, 16, 16, 15, 14, 16, 16, 17, 17, 16, 13, 15, 17, 15, 18, 16, 17, 16, 16, 15, 17, 15, 17, 15, 17, 15, 14, 3, 7, 17, 16, 18, 15, 16, 17, 16, 17, 11, 3, 4];

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

export function TrackWaveform({ audioRef }: { audioRef: RefObject<HTMLAudioElement | null> }) {
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const sync = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setPosition(audio.currentTime);
    };
    sync();
    const events = ["timeupdate", "durationchange", "emptied", "seeked"];
    for (const event of events) audio.addEventListener(event, sync);
    return () => {
      for (const event of events) audio.removeEventListener(event, sync);
    };
  }, [audioRef]);

  function seek(seconds: number) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = seconds;
    setPosition(audio.currentTime);
  }

  const progress = duration > 0 ? position / duration : 0;
  return (
    <div className={styles.timeline}>
      <div className={styles.track}>
        <div className={styles.bars} aria-hidden="true">
          {levels.map((height, i) => (
            <span key={i} style={{ height: height + "px" }} data-played={i / levels.length < progress} />
          ))}
        </div>
        <input
          type="range"
          min="0"
          max={duration}
          step="1"
          value={position}
          aria-label="Seek in song"
          aria-valuetext={clock(position) + " of " + clock(duration)}
          disabled={!duration}
          onChange={(event) => seek(event.currentTarget.valueAsNumber)}
        />
      </div>
      <span aria-hidden="true" className={styles.time}>{clock(position)}</span>
    </div>
  );
}
