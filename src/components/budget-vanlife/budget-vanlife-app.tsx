"use client";

import { useEffect, useRef, useState } from "react";
import { budgetVanlifeMarkup } from "./markup";
import "./budget-vanlife.css";

declare global {
  interface Window {
    VLC_bootBudgetVanlife?: () => void;
    VLC_destroyBudgetVanlife?: (() => void) | null;
  }
}

const SCRIPTS = [
  "/guides/budget-vanlife/vlc-data.js",
  "/guides/budget-vanlife/vlc-engine.js",
  "/guides/budget-vanlife/vlc-ui.js",
] as const;

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-vlc="${src}"]`,
    );
    if (existing) {
      if (existing.dataset.loaded === "1") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error(`Impossible de charger ${src}`)),
        { once: true },
      );
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.vlc = src;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "1";
        resolve();
      },
      { once: true },
    );
    script.addEventListener(
      "error",
      () => reject(new Error(`Impossible de charger ${src}`)),
      { once: true },
    );
    document.body.appendChild(script);
  });
}

export function BudgetVanlifeApp() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    if (!host) return;

    if (!host.querySelector("#budget-vanlife-root")) {
      host.innerHTML = budgetVanlifeMarkup;
    }

    (async () => {
      try {
        for (const src of SCRIPTS) {
          await loadScript(src);
          if (cancelled) return;
        }
        if (cancelled) return;
        if (typeof window.VLC_bootBudgetVanlife !== "function") {
          throw new Error("Moteur Budget Vanlife indisponible");
        }
        window.VLC_bootBudgetVanlife();
      } catch {
        if (!cancelled) {
          setError("Le calculateur n’a pas pu se charger. Rechargez la page.");
        }
      }
    })();

    return () => {
      cancelled = true;
      window.VLC_destroyBudgetVanlife?.();
      host.innerHTML = "";
    };
  }, []);

  return (
    <div className="section budget-vanlife-page">
      {error ? <p role="alert">{error}</p> : null}
      <noscript>
        <p>
          Activez JavaScript pour utiliser le calculateur Budget Vanlife. Les
          calculs restent sur votre téléphone.
        </p>
      </noscript>
      <div
        ref={hostRef}
        dangerouslySetInnerHTML={{ __html: budgetVanlifeMarkup }}
        suppressHydrationWarning
      />
    </div>
  );
}
