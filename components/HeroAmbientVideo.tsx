"use client";

import { useEffect, useRef, useState } from "react";

// 首頁溫暖氛圍短片：靜音循環、無字幕、無控制列。
// 效能守門：preload="none"，捲到看得到才載入播放，離開畫面暫停；
// 先顯示 poster 圖，不拖首屏。prefers-reduced-motion 時只顯示 poster 靜態圖、永不載入影片。
export default function HeroAmbientVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (shouldLoad) videoRef.current?.play().catch(() => {});
  }, [shouldLoad]);

  return (
    <figure className="m-0">
      <video
        ref={videoRef}
        className="block w-full aspect-[16/10] lg:aspect-[4/5] object-cover rounded-[16px] bg-blockwarm"
        poster="/video/hero-ambient-poster.jpg"
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
      >
        {shouldLoad && (
          <>
            <source src="/video/hero-ambient.webm" type="video/webm" />
            <source src="/video/hero-ambient.mp4" type="video/mp4" />
          </>
        )}
      </video>
      <figcaption className="mt-3 text-[14px] text-ink2">
        照顧，是每天陪在身邊的小事。錢的部分，先算清楚，心裡就有底。
      </figcaption>
    </figure>
  );
}
