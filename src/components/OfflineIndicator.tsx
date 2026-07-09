"use client";

import { WifiOff } from "lucide-react";

export default function OfflineIndicator() {
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] anim-fade-down">
      <div className="bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-2 text-center">
        <div className="flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 text-white" />
          <span className="text-xs font-bold text-white">
            Нет подключения — данные могут быть устаревшими
          </span>
        </div>
      </div>
    </div>
  );
}
