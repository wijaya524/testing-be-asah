"use client";

import { useEffect, useRef } from "react";

export default function ActivityTracker({ moduleId }: { moduleId: string }) {
  const startTimeRef = useRef<number>(Date.now());
  const hasSentRef = useRef(false);

  useEffect(() => {
    // Reset waktu mulai & flag setiap kali modul berubah
    (window as any).hasSentModuleStats = false;
    startTimeRef.current = Date.now();
    hasSentRef.current = false;

    const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/learning/activity`;

    const sendActivityData = () => {
      if ((window as any).hasSentModuleStats || hasSentRef.current) {
        return;
      }
      hasSentRef.current = true;

      const startTime = startTimeRef.current;
      const durationInSeconds = Math.round((Date.now() - startTime) / 1000);

      // Abaikan kalau cuma open bentar banget
      if (durationInSeconds < 5) return;

      const payload = {
        moduleId,
        type: "MODULE_VIEWED",
        durationInSeconds,
      };

      const body = JSON.stringify(payload);

      // 1️⃣ Prioritas: sendBeacon (paling aman untuk tab close / reload)
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: "application/json" });
        navigator.sendBeacon(endpoint, blob);
        return;
      }

      // 2️⃣ Fallback: fetch dengan keepalive (untuk browser yang tidak punya sendBeacon)
      try {
        fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body,
          keepalive: true,
          credentials: "include", // pastikan cookie httpOnly ikut
        }).catch((err) => {
          console.error("Failed to send activity (fallback fetch):", err);
        });
      } catch (err) {
        console.error("Failed to send activity:", err);
      }
    };

    const handlePageHide = () => {
      sendActivityData();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        sendActivityData();
      }
    };

    const handleBeforeUnload = () => {
      sendActivityData();
    };

    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("beforeunload", handleBeforeUnload);

    // Cleanup: terpanggil saat user pindah halaman (Next.js navigate) / unmount komponen
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("beforeunload", handleBeforeUnload);

      // Kirim sekali lagi saat unmount (misal pindah ke modul lain)
      sendActivityData();
    };
  }, [moduleId]);

  return null;
}
