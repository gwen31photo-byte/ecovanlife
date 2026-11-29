"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import {
  WITHDRAWAL_CONSENT_TEXT,
  WITHDRAWAL_CONSENT_VERSION,
} from "@/content/consent";
import type { ShopProductSlug } from "@/content/ebooks";
import styles from "./boutique.module.css";

type PurchaseActionProps = {
  slug: ShopProductSlug;
  price: string;
  economadeHref: string;
  stripeEnabled: boolean;
  fullWidth?: boolean;
  label?: string;
};

export function PurchaseAction({
  slug,
  price,
  economadeHref,
  stripeEnabled,
  fullWidth = false,
  label,
}: PurchaseActionProps) {
  const checkboxId = useId();
  const [waiverAccepted, setWaiverAccepted] = useState(false);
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
    if (!waiverAccepted) {
      setError(
        "Merci de cocher la case de consentement avant de lancer le paiement."
      );
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          withdrawalWaiverAccepted: true,
          consentVersion: WITHDRAWAL_CONSENT_VERSION,
        }),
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

  const defaultLabel = `Tester l’achat (${price} · mode TEST)`;

  return (
    <div className={styles.buyWrapper}>
      <div className={styles.consentBox}>
        <label className={styles.consentLabel} htmlFor={checkboxId}>
          <input
            id={checkboxId}
            type="checkbox"
            checked={waiverAccepted}
            onChange={(event) => {
              setWaiverAccepted(event.target.checked);
              if (event.target.checked) setError(null);
            }}
          />
          <span>
            {WITHDRAWAL_CONSENT_TEXT}{" "}
            <Link href="/cgv">Consulter le brouillon de CGV (mode test)</Link>.
          </span>
        </label>
      </div>

      <button
        type="button"
        className={buttonClass}
        onClick={handleStripeCheckout}
        disabled={loading || !waiverAccepted}
      >
        <Lock size={14} aria-hidden="true" />
        <span>
          {loading ? "Redirection vers Stripe…" : (label ?? defaultLabel)}
        </span>
      </button>

      {error && (
        <p className={styles.buyError} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
