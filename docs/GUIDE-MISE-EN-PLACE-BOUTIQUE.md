# Guide de mise en place — Boutique EcoVanLife (Stripe TEST + livraison PDF sécurisée)

Ce guide explique comment tester la boutique directe sur **ecovanlife.fr** (4 ebooks à l’unité + 2 packs) en mode **Stripe TEST**, sans jamais exposer les PDF payants dans Git ni activer de paiements réels avant l’immatriculation (SIREN/SIRET) et la validation juridique.

---

## 1. Garde-fous de sécurité intégrés

| Mécanisme | Comportement |
| --- | --- |
| `STRIPE_CHECKOUT_ENABLED=false` | **Interrupteur principal.** Tant qu’il vaut `false` (ou est absent), `/boutique` et `/boutique/[slug]` gardent les 6 liens **Economade**, `/api/checkout` répond `403`, et `/cgv` reste non publiée (`404`). |
| Verrou **Stripe LIVE bloqué** | Dans cette version, le code **interdit explicitement** toute clé `sk_live_` / `rk_live_` et tout événement Stripe `livemode: true`. Seul Stripe **mode TEST** (`sk_test_...`) peut fonctionner. |
| Contrôle complet avant paiement | Avant de créer une session Stripe, le serveur vérifie que **tous** les prérequis sont prêts : clé Stripe TEST, secret webhook, secret de jetons (≥ 32 caractères), `SHOP_BASE_URL` valide, `SHOP_DATA_DIR` accessible, PDFs présents et valides (`%PDF-`) hors dépôt/hors `public/`, et service e-mail opérationnel. Si un seul élément manque, le paiement est refusé et la boutique se replie sur Economade. |
| `EBOOKS_STORAGE_DIR` | Dossier **privé hors Git et hors `public/`** (vérifié après résolution des liens symboliques) contenant les 4 PDF payants, servis en streaming. |
| `SHOP_DATA_DIR` | Dossier **privé persistant hors Git et hors `.next/standalone`** enregistrant chaque commande, la preuve horodatée du consentement rétractation, les verrous anti-double e-mail et les révocations en cas de remboursement ou contestation. |
| `/boutique/merci` protégée | Accessible uniquement via le cookie `HttpOnly` posé au moment du paiement. L’e-mail du client est masqué (`b***@d***.fr`), et la date d’expiration des liens (30 jours) est figée à la date de commande sans reconduction au rechargement. |

---

## 2. Préparer les 2 dossiers privés hors Git (local & Hostinger)

> **Important :** ne jamais placer les PDF payants ni les données de commandes dans `public/` ni dans le dépôt Git.

Créez deux dossiers privés **en dehors du dépôt applicatif** (ex. sur Hostinger au même niveau que `domains/` : `/home/uXXXXXXXXX/private/...`) :

1. **`EBOOKS_STORAGE_DIR`** — déposez les 4 fichiers PDF valides (`%PDF-`) avec exactement ces noms :
   ```text
   voyager-sobrement.pdf
   gerer-chaque-goutte.pdf
   produire-son-energie.pdf
   camp-de-base-nomade.pdf
   ```
2. **`SHOP_DATA_DIR`** — dossier vide accessible en lecture/écriture par Node.js (le site y crée automatiquement `orders/`, `payment-intents/`, `events/` et `email-locks/`).

---

## 3. Générer le secret de signature des liens PDF

```bash
openssl rand -hex 32
```

Copiez cette valeur (64 caractères) dans `DOWNLOAD_TOKEN_SECRET`. Les valeurs courtes (< 32 caractères) ou d’exemple sont automatiquement rejetées.

---

## 4. Configurer Stripe en mode TEST

1. Dans le tableau de bord **Stripe**, activez **Mode test**.
2. Copiez la clé secrète TEST (`sk_test_...`) dans `STRIPE_SECRET_KEY`.
3. Configurez le webhook :
   - **En local** (Stripe CLI) :
     ```bash
     stripe login
     stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
     ```
   - **Sur un serveur de test HTTPS** : endpoint `https://ecovanlife.fr/api/webhooks/stripe`
   - **Événements obligatoires à écouter** :
     - `checkout.session.completed`
     - `checkout.session.async_payment_succeeded`
     - `charge.refunded` *(révocation automatique des téléchargements en cas de remboursement)*
     - `charge.dispute.created` *(révocation automatique en cas de contestation bancaire)*
4. Copiez le secret (`whsec_...`) dans `STRIPE_WEBHOOK_SECRET`.

---

## 5. Configurer l’envoi d’e-mails (obligatoire pour activer le paiement)

### Option A — SMTP Hostinger (boîte `contact@ecovanlife.fr`)
```env
EMAIL_PROVIDER=smtp
EMAIL_FROM="EcoVanLife <contact@ecovanlife.fr>"
EMAIL_REPLY_TO=contact@ecovanlife.fr
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=contact@ecovanlife.fr
SMTP_PASS=votre_mot_de_passe_boite_mail
```

### Option B — Resend (API HTTPS)
```env
EMAIL_PROVIDER=resend
EMAIL_FROM="EcoVanLife <contact@ecovanlife.fr>"
EMAIL_REPLY_TO=contact@ecovanlife.fr
RESEND_API_KEY=re_votre_cle_api
```

---

## 6. Tester en local de bout en bout

1. Copiez `.env.example` vers `.env.local` et renseignez :
   - `SHOP_BASE_URL=http://localhost:3000`
   - `STRIPE_CHECKOUT_ENABLED=true`
   - `STRIPE_SECRET_KEY=sk_test_...`
   - `STRIPE_WEBHOOK_SECRET=whsec_...`
   - `EBOOKS_STORAGE_DIR=/chemin/hors-repo/ecovanlife-ebooks`
   - `SHOP_DATA_DIR=/chemin/hors-repo/ecovanlife-data`
   - `DOWNLOAD_TOKEN_SECRET=...`
   - Vos variables `SMTP_*` ou `RESEND_API_KEY`
2. Lancez les tests automatisés :
   ```bash
   npm test
   ```
3. Lancez le serveur (`npm run dev`) et `stripe listen --forward-to http://localhost:3000/api/webhooks/stripe`.
4. Sur `http://localhost:3000/boutique` :
   - Cochez la case de consentement (exécution immédiate + renoncement au droit de rétractation).
   - Payez avec la carte de test Stripe `4242 4242 4242 4242`.
   - Vérifiez `/boutique/merci` (e-mail masqué, date d’expiration fixe, liens PDF fonctionnels), la réception de l’e-mail de confirmation sur support durable, puis testez un remboursement depuis Stripe Test Dashboard pour constater la révocation immédiate des liens PDF.

---

## 7. Étapes ultérieures avant ouverture commerciale (PR dédiée après SIREN/SIRET)

Cette PR laisse le mode Stripe LIVE **verrouillé dans le code** et la page `/cgv` **non publiée** lorsque `STRIPE_CHECKOUT_ENABLED=false`.

Lorsque Gwenaëlle aura reçu son **SIREN/SIRET** :
1. Compléter et faire valider juridiquement [docs/PROJET-CGV-A-VALIDER.md](./PROJET-CGV-A-VALIDER.md) (statut, SIREN/SIRET, adresse, mention TVA art. 293 B CGI, médiateur de la consommation).
2. Ouvrir une nouvelle PR dédiée pour publier les mentions légales, la politique de confidentialité et les CGV définitives, et déverrouiller `STRIPE_LIVE_DISABLED` après validation finale.
