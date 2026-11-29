"use client";

import { useState } from "react";
import { ArrowUpRight, Lock } from "lucide-react";
import type { ShopProductSlug } from "@/content/ebooks";
import styles from "./boutique.module.css";

type PurchaseActionProps = {
  slug: ShopProductSlug;
  price: string;
  economadeHref: string;
  stripeEnabled: boolean;
  isTestMode: boolean;
  fullWidth?: boolean;
  label?: string;
};

export function PurchaseAction({
  slug,
  price,
  economadeHref,
  stripeEnabled,
  isTestMode,
  fullWidth = false,
  label,
}: PurchaseActionProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buttonClass = fullWidth
    ? `${styles.buyButton} ${styles.buyButtonFull}`
    : styles.buyButton;

  if (!stripeEnabled) {
    return (
      <div className={styles.buyWrapper}>
        <a
          className={buttonClass}
          href={economadeHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>{label ?? `Acheter sur Economade · ${price}`}</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    );
  }

  async function handleStripeCheckout() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });

      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(
          data.error ||
            "Impossible de démarrer le paiement pour le moment. Merci de réessayer."
        );
        setLoading(false);
        return;
      }

      window.location.assign(data.url);
    } catch {
      setError(
        "Connexion au serveur impossible. Vérifiez votre connexion internet et réessayez."
      );
      setLoading(false);
    }
  }

  const defaultLabel = isTestMode
    ? `Tester l’achat (${price} · mode test)`
    : `Acheter et télécharger · ${price}`;

  return (
    <div className={styles.buyWrapper}>
      <button
        type="button"
        className={buttonClass}
        onClick={handleStripeCheckout}
        disabled={loading}
      >
        <Lock size={14} aria-hidden="true" />
        <span>{loading ? "Redirection vers Stripe…" : (label ?? defaultLabel)}</span>
      </button>
      {error && (
        <p className={styles.buyError} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
