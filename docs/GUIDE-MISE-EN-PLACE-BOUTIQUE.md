# Guide de mise en place — Boutique EcoVanLife (CB + PayPal via Stripe)

Ce guide explique comment activer la boutique directe sur **ecovanlife.fr** (4 ebooks à l’unité + 2 packs) avec paiement par **carte bancaire (CB)** et **PayPal** via Stripe Checkout, sans aucun lien externe et avec livraison sécurisée des PDF depuis un dossier privé hors Git.

---

## 1. Activer CB + PayPal dans Stripe (en 2 minutes)

Le code laisse Stripe gérer automatiquement les moyens de paiement en euros (`EUR`) :

1. Connectez-vous au tableau de bord **Stripe** (en mode **Test** pour vos essais, puis en mode **Live** quand vous ouvrez les ventes).
2. Allez dans **Paramètres → Paiements → Moyens de paiement**.
3. Vérifiez que **Cartes** est activé et cliquez sur **Activer** en face de **PayPal** (associez votre compte PayPal si Stripe le demande).
4. Les deux choix (**Carte bancaire** et **PayPal**) apparaîtront automatiquement sur la page de paiement Stripe Checkout.

---

## 2. Préparer les 2 dossiers privés sur Hostinger (hors Git et hors `public/`)

> **Important :** ne jamais placer les 4 PDF payants ni les données de commandes dans `public/` ni dans le dépôt Git.

Créez deux dossiers privés en dehors du répertoire déployé (ex. `/home/uXXXXXXXXX/private/...`) :

1. **`EBOOKS_STORAGE_DIR`** — déposez les 4 fichiers PDF valides (`%PDF-`) avec exactement ces noms :
   ```text
   voyager-sobrement.pdf
   gerer-chaque-goutte.pdf
   produire-son-energie.pdf
   camp-de-base-nomade.pdf
   ```
2. **`SHOP_DATA_DIR`** — dossier vide accessible en lecture/écriture par Node.js (enregistre les commandes, les preuves de consentement, les verrous anti-doublon d’e-mail et les révocations sur remboursement).

---

## 3. Configurer le webhook Stripe

Dans Stripe → **Développeurs → Webhooks → Ajouter un endpoint** :
- URL : `https://ecovanlife.fr/api/webhooks/stripe`
- Événements obligatoires à cocher :
  - `checkout.session.completed`
  - `checkout.session.async_payment_succeeded`
  - `charge.refunded` *(révocation automatique des téléchargements après remboursement)*
  - `charge.dispute.created` *(révocation automatique en cas de contestation)*
- Copiez le secret (`whsec_...`) dans `STRIPE_WEBHOOK_SECRET`.

---

## 4. Variables d’environnement Hostinger

Générez le secret de signature des liens PDF :

```bash
openssl rand -hex 32
```

Puis renseignez les variables sur Hostinger (ou `.env.local` en local) :

```env
SHOP_BASE_URL=https://ecovanlife.fr
SHOP_SUPPORT_EMAIL=contact@ecovanlife.fr

STRIPE_CHECKOUT_ENABLED=true
# false + sk_test_... pour tester | true + sk_live_... pour les vrais paiements
STRIPE_ALLOW_LIVE=false
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

EBOOKS_STORAGE_DIR=/home/uXXXXXXXXX/private/ecovanlife-ebooks
SHOP_DATA_DIR=/home/uXXXXXXXXX/private/ecovanlife-data
DOWNLOAD_TOKEN_SECRET=votre_cle_generee_de_64_caracteres
DOWNLOAD_TOKEN_TTL_DAYS=30

# E-mails (SMTP Hostinger ou Resend)
EMAIL_PROVIDER=smtp
EMAIL_FROM="EcoVanLife <contact@ecovanlife.fr>"
EMAIL_REPLY_TO=contact@ecovanlife.fr
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=contact@ecovanlife.fr
SMTP_PASS=votre_mot_de_passe_boite_mail
```

*(Alternative Resend : `EMAIL_PROVIDER=resend` + `RESEND_API_KEY=re_...`.)*

---

## 5. Ajouter le SIRET dès sa réception (sans toucher au code)

Dès que Gwenaëlle reçoit son numéro SIRET, il suffit d’ajouter ces variables sur Hostinger et de redémarrer l’application Node.js — `/mentions-legales` et `/cgv` les afficheront automatiquement :

```env
SHOP_VENDOR_NAME="Gwenaëlle Merlé — EcoVanLife"
SHOP_SIRET=votre_numero_siret
SHOP_VENDOR_ADDRESS="Votre adresse professionnelle"
SHOP_VAT_MENTION="TVA non applicable, art. 293 B du CGI"
SHOP_MEDIATOR="Nom et URL du médiateur de la consommation"
```

---

## 6. Vérification automatique

```bash
npm test
npm run typecheck
npm run lint
npm run build
```
