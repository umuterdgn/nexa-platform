"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, BellRing, Loader2, Send } from "lucide-react";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

interface HqPushButtonProps {
  onNotify?: (type: "ok" | "err", text: string) => void;
}

export function HqPushButton({ onNotify }: HqPushButtonProps) {
  const [supported, setSupported] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      return;
    }
    setSupported(true);

    let cancelled = false;
    navigator.serviceWorker
      .getRegistration("/sw.js")
      .then((reg) => reg?.pushManager?.getSubscription())
      .then((sub) => {
        if (!cancelled && sub && Notification.permission === "granted") {
          setSubscribed(true);
        }
      })
      .catch(() => {
        // ignore check failure
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleEnablePush = useCallback(async () => {
    if (!supported || subscribing) return;
    setSubscribing(true);
    try {
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        onNotify?.("err", "Tarayıcı bildirim izni reddedildi.");
        return;
      }

      const keyRes = await fetch("/api/hq/push/vapid-key", { cache: "no-store" });
      const keyJson = (await keyRes.json().catch(() => ({}))) as {
        ok?: boolean;
        publicKey?: string;
        error?: string;
      };
      if (!keyRes.ok || !keyJson.ok || !keyJson.publicKey) {
        throw new Error(keyJson.error || "VAPID public key alınamadı.");
      }

      let subscription = await reg.pushManager.getSubscription();
      if (!subscription) {
        subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(keyJson.publicKey),
        });
      }

      const subRes = await fetch("/api/hq/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });
      const subJson = (await subRes.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!subRes.ok || !subJson.ok) {
        throw new Error(subJson.error || "Push aboneliği kaydedilemedi.");
      }

      setSubscribed(true);
      onNotify?.("ok", "Chrome PWA bildirimleri başarıyla aktifleştirildi.");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Bildirim aboneliği başarısız oldu.";
      onNotify?.("err", msg);
    } finally {
      setSubscribing(false);
    }
  }, [supported, subscribing, onNotify]);

  const handleTestPush = useCallback(async () => {
    if (testing) return;
    setTesting(true);
    try {
      const res = await fetch("/api/hq/push/test", { method: "POST" });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Test bildirimi gönderilemedi.");
      }
      onNotify?.("ok", "Test bildirimi gönderildi.");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Test bildirimi başarısız oldu.";
      onNotify?.("err", msg);
    } finally {
      setTesting(false);
    }
  }, [testing, onNotify]);

  if (!supported) return null;

  if (subscribed) {
    return (
      <div className="inline-flex items-center gap-1">
        <span
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#30D158]/30 bg-[#30D158]/10 px-2.5 py-1.5 min-h-[38px] sm:min-h-0 text-xs font-medium text-[#30D158]"
          title="Chrome PWA Push Bildirimleri Aktif"
        >
          <BellRing className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Bildirim Aktif</span>
        </span>
        <button
          type="button"
          onClick={handleTestPush}
          disabled={testing}
          title="Test bildirimi gönder"
          className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-zinc-800/80 px-2.5 py-1.5 min-h-[38px] sm:min-h-0 text-xs font-medium text-zinc-200 transition disabled:opacity-50 cursor-pointer"
        >
          {testing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0A84FF]" />
          ) : (
            <Send className="w-3 h-3 text-[#0A84FF]" />
          )}
          <span>Test</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleEnablePush}
      disabled={subscribing}
      title="Chrome PWA bildirimlerini aç"
      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0A84FF]/30 bg-[#0A84FF]/10 hover:bg-[#0A84FF]/20 min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 px-2.5 sm:px-3 sm:py-1.5 text-xs font-medium text-[#0A84FF] transition disabled:opacity-50 cursor-pointer"
    >
      {subscribing ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Bell className="w-3.5 h-3.5" />
      )}
      <span className="hidden sm:inline">
        {subscribing ? "Açılıyor..." : "Bildirimleri Aç"}
      </span>
    </button>
  );
}
