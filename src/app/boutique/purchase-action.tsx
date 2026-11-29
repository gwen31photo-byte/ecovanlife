"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import {
  WITHDRAWAL_CONSENT_TEXT,
  WITHDRAWAL_CONSENT_VERSION,
} from "@/content/consent";
import type { ShopProductSlug } from "@/content/ebooks";
import styles from "./boutique.module.css";

type PurchaseActionProps = {
  slug: ShopProductSlug;
  price: string;
  stripeMode: "test" | "live" | "disabled";
  fullWidth?: boolean;
  label?: string;
};

export function PurchaseAction({
  slug,
  price,
  stripeMode,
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

  if (stripeMode === "disabled") {
    return (
      <div className={styles.buyWrapper}>
        <button
          type="button"
          className={buttonClass}
          disabled
          aria-disabled="true"
        >
          <Lock size={14} aria-hidden="true" />
          <span>Paiement CB / PayPal bientôt activé · {price}</span>
        </button>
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

  const defaultLabel =
    stripeMode === "test"
      ? `Tester l’achat CB / PayPal (${price} · mode TEST)`
      : `Payer par CB ou PayPal · ${price}`;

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
            <Link href="/cgv">Consulter les CGV</Link>.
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
          {loading ? "Redirection vers le paiement…" : (label ?? defaultLabel)}
        </span>
      </button>

      <p className={styles.legalMicro}>
        Carte bancaire (CB, Visa, Mastercard) ou PayPal · Paiement sécurisé Stripe
      </p>

      {error && (
        <p className={styles.buyError} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
