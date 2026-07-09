"use client";

import { useState, useEffect, ReactNode } from "react";
import { usePWA } from "@/hooks/usePWA";
import InstallBanner, { IOSInstallBanner } from "@/components/InstallBanner";
import OfflineIndicator from "@/components/OfflineIndicator";

export default function PWAProvider({ children }: { children: ReactNode }) {
  const { deferredPrompt, isInstalled, isOnline, installApp } = usePWA();
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Detect iOS
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIOS(ios);

    // Show install banner after a short delay if not installed
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
    if (!isStandalone) {
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    setShowBanner(false);
    // Don't show again for this session
    sessionStorage.setItem("installBannerDismissed", "true");
  };

  const shouldShowBanner =
    showBanner &&
    !isInstalled &&
    !sessionStorage.getItem("installBannerDismissed");

  return (
    <>
      {!isOnline && <OfflineIndicator />}
      {children}
      {/* Android/Chrome install prompt */}
      {shouldShowBanner && deferredPrompt && !isIOS && (
        <InstallBanner onInstall={installApp} onDismiss={handleDismiss} />
      )}
      {/* iOS install instructions */}
      {shouldShowBanner && isIOS && (
        <IOSInstallBanner onDismiss={handleDismiss} />
      )}
    </>
  );
}
