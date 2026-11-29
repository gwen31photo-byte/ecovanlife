# Guide de mise en place — Boutique EcoVanLife (Stripe TEST + livraison PDF sécurisée)

Ce guide explique comment tester puis activer la boutique directe sur **ecovanlife.fr** (4 ebooks à l’unité + 2 packs), sans jamais exposer les PDF payants dans Git ni activer de paiements réels avant l’immatriculation (SIREN/SIRET) de Gwenaëlle.

---

## 1. Vue d’ensemble et sécurité

| Mécanisme | Rôle |
| --- | --- |
| `STRIPE_CHECKOUT_ENABLED=false` | **Interrupteur principal.** Tant qu’il vaut `false` (ou est absent), `/boutique` et `/boutique/[slug]` gardent les liens vers **Economade** et `/api/checkout` refuse toute création de session (`HTTP 403`). |
| `STRIPE_SECRET_KEY=sk_test_...` | Permet de tester tout le parcours (Checkout, `/boutique/merci`, webhook, e-mail, téléchargement PDF) sans aucun débit réel. Un bandeau **« Mode TEST Stripe »** s’affiche automatiquement sur la boutique. |
| `EBOOKS_STORAGE_DIR` | Dossier **privé hors Git et hors `public/`** où sont déposés les 4 PDF payants. Le serveur refuse explicitement tout chemin pointant dans `public/`. |
| `DOWNLOAD_TOKEN_SECRET` | Clé secrète HMAC-SHA256 qui signe les liens `/api/download/[slug]?token=...` (valables 30 jours par défaut, sans base de données). |

---

## 2. Déposer les 4 PDF payants hors Git

> **Important :** ne jamais placer les 4 PDF payants dans `public/ebooks/` ni les commiter dans Git. Seuls les 3 ebooks gratuits restent dans `public/ebooks/`.

Créez un dossier privé **en dehors du dépôt Git** (ou, en test local, dans `private-ebooks/` qui est ignoré par `.gitignore`) :

- En local (exemple) : `/home/votre-user/ecovanlife-ebooks-prives`
- Sur Hostinger (exemple) : `/home/uXXXXXXXXX/private/ecovanlife-ebooks` (au même niveau que `domains/`, jamais dans `public_html/` ni dans `public/`)

Déposez-y les 4 fichiers avec **exactement ces noms** :

```text
voyager-sobrement.pdf
gerer-chaque-goutte.pdf
produire-son-energie.pdf
camp-de-base-nomade.pdf
```

Les 2 packs utilisent automatiquement ces mêmes 4 fichiers :
- **Pack Autonomie Complète (45 € au lieu de 57 €)** → `produire-son-energie.pdf`, `gerer-chaque-goutte.pdf`, `voyager-sobrement.pdf`
- **L’Intégrale EcoVanLife (65 € au lieu de 86 €)** → les 4 fichiers

---

## 3. Générer le secret de signature des liens PDF

Dans un terminal, générez une clé aléatoire robuste (64 caractères hexadécimaux) :

```bash
openssl rand -hex 32
```

Copiez le résultat dans la variable `DOWNLOAD_TOKEN_SECRET`.

---

## 4. Configurer Stripe en mode TEST

1. Connectez-vous au tableau de bord **Stripe** et activez le bouton **Mode test** (en haut à droite).
2. Allez dans **Développeurs → Clés API** et copiez la **Clé secrète** (`sk_test_...`) dans `STRIPE_SECRET_KEY`.
3. **Pour tester en local** (avec Stripe CLI) :
   ```bash
   stripe login
   stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
   ```
   Copiez le secret affiché (`whsec_...`) dans `STRIPE_WEBHOOK_SECRET`.
4. **Pour tester en ligne (préprod / Hostinger en mode TEST)** :
   - Dans Stripe (Mode test) → **Développeurs → Webhooks → Ajouter un endpoint**
   - URL : `https://ecovanlife.fr/api/webhooks/stripe`
   - Événements à écouter :
     - `checkout.session.completed`
     - `checkout.session.async_payment_succeeded`
   - Copiez le **Secret de signature** (`whsec_...`) dans `STRIPE_WEBHOOK_SECRET`.

---

## 5. Configurer l’envoi d’e-mails (SMTP Hostinger ou Resend)

Le webhook Stripe envoie automatiquement un e-mail récapitulatif contenant les liens de téléchargement personnels (valables 30 jours).

### Option A — SMTP Hostinger (recommandé si vous avez déjà `contact@ecovanlife.fr` sur Hostinger)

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

1. Créez un compte sur [resend.com](https://resend.com), vérifiez le domaine `ecovanlife.fr` (enregistrements SPF/DKIM dans la zone DNS Hostinger) et créez une clé API.
2. Renseignez :

```env
EMAIL_PROVIDER=resend
EMAIL_FROM="EcoVanLife <contact@ecovanlife.fr>"
EMAIL_REPLY_TO=contact@ecovanlife.fr
RESEND_API_KEY=re_votre_cle_api
```

> Si aucun fournisseur n’est encore renseigné (`EMAIL_PROVIDER=none` ou variables vides), la commande fonctionne quand même sur `/boutique/merci` et le webhook journalise un avertissement sans planter.

---

## 6. Tester de bout en bout en local

1. Copiez `.env.example` vers `.env.local` et complétez :
   - `SHOP_BASE_URL=http://localhost:3000`
   - `STRIPE_CHECKOUT_ENABLED=true`
   - `STRIPE_SECRET_KEY=sk_test_...`
   - `STRIPE_WEBHOOK_SECRET=whsec_...`
   - `EBOOKS_STORAGE_DIR=/chemin/vers/vos/4-pdf`
   - `DOWNLOAD_TOKEN_SECRET=...`
   - Vos variables `SMTP_*` ou `RESEND_API_KEY`
2. Lancez le site (`npm run dev`) et `stripe listen --forward-to http://localhost:3000/api/webhooks/stripe`.
3. Rendez-vous sur `http://localhost:3000/boutique` :
   - Vérifiez l’affichage du bandeau **« Boutique en mode TEST Stripe »**.
   - Cliquez sur un ebook ou un pack (ex. *Pack Autonomie Complète* ou *L’Intégrale EcoVanLife*).
   - Sur la page Stripe Checkout (mode test), payez avec la carte de test Stripe :
     - Numéro : `4242 4242 4242 4242`
     - Expiration : n’importe quelle date future (ex. `12/30`)
     - CVC : `123`
4. Vérifiez :
   - Redirection automatique vers `/boutique/merci?session_id=cs_test_...`
   - Boutons de téléchargement fonctionnels (1 PDF pour un ebook, 3 pour le Pack Autonomie Complète, 4 pour L’Intégrale)
   - Réception de l’e-mail `[TEST] Vos guides EcoVanLife sont prêts` contenant les mêmes liens
   - Accès refusé (`HTTP 403`) si le paramètre `?token=...` est absent ou modifié

---

## 7. Checklist de passage en production (dès que Gwenaëlle a son SIREN/SIRET)

Tant que `STRIPE_CHECKOUT_ENABLED=false` sur Hostinger, la production reste 100 % sûre (tous les boutons pointent vers Economade).

Quand le statut juridique et le **SIREN/SIRET** sont prêts :

1. **Compléter les pages légales** :
   - `src/app/mentions-legales/page.tsx` : renseigner le statut, le numéro SIREN/SIRET, l’adresse postale et passer `robots: { index: true, follow: true }`.
   - `src/app/cgv/page.tsx` : renseigner le vendeur, le SIRET, la mention TVA (`TVA non applicable, art. 293 B du CGI` si micro-entreprise), le médiateur de la consommation agréé, et passer `robots: { index: true, follow: true }`.
   - `src/app/confidentialite/page.tsx` : relire et passer `robots: { index: true, follow: true }`.
2. **Vérifier le dossier privé Hostinger** : confirmer la présence des 4 PDF dans `EBOOKS_STORAGE_DIR` (hors Git et hors `public/`).
3. **Passer Stripe en mode LIVE** :
   - Remplacer `STRIPE_SECRET_KEY` par la clé LIVE (`sk_live_...`).
   - Créer le webhook LIVE dans Stripe vers `https://ecovanlife.fr/api/webhooks/stripe` (`checkout.session.completed`, `checkout.session.async_payment_succeeded`) et renseigner `STRIPE_WEBHOOK_SECRET` (`whsec_...` LIVE).
   - Configurer le nom public du relevé bancaire et les coordonnées légales dans le tableau de bord Stripe.
4. **Activer la boutique directe** :
   - Dans les variables d’environnement Hostinger, passer `STRIPE_CHECKOUT_ENABLED=true` et `SHOP_BASE_URL=https://ecovanlife.fr`.
   - Redémarrer l’application Node.js (aucune recompilation nécessaire pour changer `STRIPE_CHECKOUT_ENABLED`).
5. **Revenir en arrière instantanément si besoin** :
   - Repasser `STRIPE_CHECKOUT_ENABLED=false` dans Hostinger et redémarrer → les liens Economade reviennent immédiatement.
