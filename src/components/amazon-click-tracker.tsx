"use client";

import { useEffect } from "react";
import { payloadFromAnchor, trackAmazonClick } from "@/lib/amazon-click";

function handleAmazonNavigation(event: MouseEvent) {
  if (event.defaultPrevented) return;
  if (event.type === "click" && event.button !== 0) return;
  if (event.type === "auxclick" && event.button !== 1) return;

  const target = event.target;
  if (!(target instanceof Element)) return;

  const anchor = target.closest("a");
  if (!anchor) return;

  const payload = payloadFromAnchor(anchor, window.location.pathname);
  if (!payload) return;

  trackAmazonClick(payload);
}

export function AmazonClickTracker() {
  useEffect(() => {
    document.addEventListener("click", handleAmazonNavigation, true);
    document.addEventListener("auxclick", handleAmazonNavigation, true);
    return () => {
      document.removeEventListener("click", handleAmazonNavigation, true);
      document.removeEventListener("auxclick", handleAmazonNavigation, true);
    };
  }, []);

  return null;
}
