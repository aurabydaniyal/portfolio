"use client";

import { useEffect } from "react";
import ChatbotView from "@/components/ui/ChatbotView";

export default function ChatPageClient() {
  useEffect(() => {
    delete document.documentElement.dataset.intro;
    document.documentElement.style.overflow = "";
    try {
      sessionStorage.setItem("portfolio_launched", "1");
    } catch {
      // ignore storage errors
    }
  }, []);

  return <ChatbotView />;
}
