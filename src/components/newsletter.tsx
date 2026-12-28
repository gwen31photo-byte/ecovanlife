"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const FALLBACK_ERROR =
  "L’inscription n’a pas abouti. Réessayez dans un instant.";

type NewsletterPayload = {
  ok?: boolean;
  message?: string;
  downloadUrl?: string;
};

function isDownloadUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  );
}

function readableMessage(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [message, setMessage] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setPending(true);
    setError(false);
    setDownloadUrl("");
    setMessage("Inscription en cours…");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, consent, website }),
      });

      let payload: NewsletterPayload | null = null;
      try {
        payload = (await response.json()) as NewsletterPayload;
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.ok) {
        setError(true);
        setMessage(readableMessage(payload?.message, FALLBACK_ERROR));
        return;
      }

      setError(false);
      setMessage(readableMessage(payload.message, "Inscription confirmée !"));
      setDownloadUrl(isDownloadUrl(payload.downloadUrl) ? payload.downloadUrl : "");
    } catch {
      setError(true);
      setMessage(FALLBACK_ERROR);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="newsletter" id="newsletter">
      <div>
        <p className="eyebrow">LES NOUVELLES DU BOUT DU MONDE</p>
        <h2>
          La check-list hiver
          <br />
          offerte à l’inscription.
        </h2>
        <p>
          Recevez gratuitement la Check-list Départ Van Autonome & Bivouac Hiver
          (PDF), puis un peu d’évasion : de nouvelles aventures, des inspirations
          et l’envie de repartir.
        </p>
      </div>
      <form onSubmit={onSubmit} aria-busy={pending}>
        <div className="newsletter-honeypot" aria-hidden="true">
          <label htmlFor="newsletter-website">Site web</label>
          <input
            id="newsletter-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>
        <label htmlFor="newsletter-email">Votre adresse e-mail</label>
        <div className="email-row">
          <input
            id="newsletter-email"
            name="email"
            type="email"
            placeholder="vous@exemple.fr"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={pending}
          />
          <button
            type="submit"
            aria-label={pending ? "Inscription en cours" : "S’inscrire à la newsletter"}
            aria-busy={pending}
            disabled={pending}
          >
            <ArrowUpRight aria-hidden="true" />
          </button>
        </div>
        <div className="newsletter-consent">
          <input
            id="newsletter-consent"
            name="consent"
            type="checkbox"
            required
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            disabled={pending}
          />
          <p>
            <label htmlFor="newsletter-consent">
              J’accepte de recevoir la newsletter EcoVanLife par e-mail, envoyée via
              Brevo. Je peux me désinscrire en un clic. Mon adresse n’est jamais
              revendue.
            </label>{" "}
            <Link href="/confidentialite">Confidentialité</Link>
          </p>
        </div>
        <p role={error ? "alert" : "status"} className="form-status">
          {message}
        </p>
        {downloadUrl ? (
          <a className="newsletter-download" href={downloadUrl} download>
            Télécharger la Check-list Départ Van Autonome & Bivouac Hiver (PDF)
          </a>
        ) : null}
      </form>
    </section>
  );
}
