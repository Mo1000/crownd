# CLAUDE.md — Crownd

> Ce fichier est le contexte complet du projet Crownd.
> Lis-le entièrement avant d'écrire la moindre ligne de code.

---

## 1. QUI SOMMES-NOUS

**Smarttco** est une entreprise tech basée à Cotonou, Bénin.
Tagline : *"Innover pour l'Afrique, Impacter le Monde."*

Équipe core :
- **Amos Ahounou** — CEO & Founder
- **Raymond Bocovo** — CMO
- **Juliana Otenia** — COO
- **Wylisse Santos** — CTO

---

## 2. LE PRODUIT : CROWND

**Crownd** est une plateforme SaaS multi-événements de vote et de récompenses pour l'Afrique de l'Ouest.

- **Tagline** : *"Crown your champions"* / *"Couronnez vos champions"*
- **Domaine cible** : `crownd.io`
- **Admin** : `admin.crownd.io`
- **Marché prioritaire** : Awards musicaux/culturels — Bénin, Togo, Côte d'Ivoire, Sénégal

### Problème résolu
Avant Crownd, organiser un vote en ligne pour un événement africain = bricoler Google Forms ou des outils non adaptés, sans paiement local, sans gestion des catégories, sans résultats en temps réel.

### Ce que Crownd fait
Tout organisateur peut créer un événement de vote, configurer ses catégories et nominés, activer des votes gratuits ou payants via Mobile Money, et suivre les résultats en direct — sans ligne de code.

---

## 3. LES TROIS ACTEURS

### 3.1 Super Admin (Smarttco)
- Accès : `admin.crownd.io`
- Voit TOUT : tous les organisateurs, tous les événements, toutes les transactions
- Peut : activer/suspendre des organisateurs, attribuer des crédits manuellement, configurer les taux de commission et les prix des packs de crédits, exporter des rapports globaux
- Identité visuelle : badge violet `Super Admin`, avatar ⚡, nom "Amos Ahounou"

### 3.2 Organisateur
- Accès : `app.crownd.io`
- S'inscrit seul (email + password, pas de validation manuelle requise)
- Peut gérer plusieurs événements simultanés selon ses crédits disponibles
- Voit uniquement ses propres données (isolation stricte)
- Reçoit une notification quand son solde passe sous 15 crédits

### 3.3 Votant (Public)
- Pas de compte requis par défaut (l'organisateur peut l'activer)
- Accède via URL publique : `crownd.io/[event-slug]`
- Expérience 100% mobile-first
- Peut voter dans plusieurs catégories d'un même événement

---

## 4. MODÈLE ÉCONOMIQUE

### Système de crédits
Les organisateurs achètent des crédits, les crédits sont consommés à la création d'événements.

**Coût de création d'un événement :**
| Option | Crédits |
|--------|---------|
| Base (création événement) | 10 |
| Votes payants activés | +5 |
| Système jury activé | +3 |
| Page personnalisée (logo/couleurs) | +2 |
| Export résultats (Excel/CSV) | +2 |

**Pack de crédits (exemple configuré par le Super Admin) :**
- 50 crédits = 5 000 FCFA

### Commissions sur votes payants
- Taux configurable par le Super Admin (défaut : 10%)
- Prélevé automatiquement sur chaque transaction de pack de votes
- Crownd collecte → déduit commission → reverse le net à l'organisateur après clôture de l'événement

### Sources de revenus Crownd (Smarttco)
1. Vente de packs de crédits (100% Crownd)
2. Commission sur votes payants (% configurable)

---

## 5. FONCTIONNALITÉS DÉTAILLÉES

### 5.1 Création d'événement (Wizard 5 étapes)

**Étape 1 — Infos générales**
- Nom, description
- Date ouverture votes, date clôture, date cérémonie
- Logo + bannière (upload)
- URL personnalisée : `crownd.io/[slug]`

**Étape 2 — Catégories**
- Création libre (pas de liste prédéfinie)
- Champs : nom, description, icône/emoji, statut
- Drag & drop pour réordonner
- Activation/désactivation individuelle

**Étape 3 — Nominés**
- Par catégorie : nom, photo, biographie courte
- Import CSV possible
- Modification après lancement autorisée

**Étape 4 — Paramètres de vote**
- Votes par personne : 1 / N / Illimité (packs)
- Gratuit ou payant
- Compte requis : Non / Requis / Optionnel
- Identification votant : Email / Téléphone / Les deux
- Jury : Oui/Non + % pondération jury vs public
- Résultats publics en temps réel : Oui / Non / Après clôture seulement

**Étape 5 — Récapitulatif & validation**
- Coût total en crédits détaillé
- Si crédits suffisants → bouton "Créer" → déduction immédiate
- Si insuffisants → message clair + bouton "Recharger"

### 5.2 Packs de votes (Système de paiement votant)

Les votants n'achètent pas des votes à l'unité, ils achètent des **packs**.

**Flux :**
1. Votant sélectionne un nominé
2. Modal s'ouvre avec sélecteur de packs (5 / 10 / 20 / 50 votes, ou input custom)
3. Calcul automatique affiché : `N votes × Prix unitaire = Total FCFA`
4. Choix du paiement : MTN Mobile Money ou Moov Money
5. Paiement confirmé → votes enregistrés instantanément
6. Email/SMS de confirmation

**Règles :**
- Un votant peut acheter plusieurs packs pour le même nominé (cumulatif)
- Un votant peut voter dans plusieurs catégories
- L'organisateur configure le prix unitaire par vote en FCFA

### 5.3 Système anti-fraude
- Email obligatoire minimum (1 email = 1 vote gratuit par catégorie)
- OTP SMS optionnel configurable
- Rate limiting automatique (max requêtes/IP/minute)
- CAPTCHA si comportement suspect
- Logs complets (timestamp, IP, device) pour chaque vote

### 5.4 Système jury
- Organisateur invite des jurés par email
- Pondération configurable : ex. 40% jury / 60% public
- Résultats finaux = score pondéré

---

## 6. STACK TECHNIQUE

```
Frontend   : TanStack Start (React) — SSR
Styling    : Tailwind CSS v4
DB         : PostgreSQL
ORM        : Drizzle ORM
Auth       : Mieux Auth
Paiements  : Fedapay ou PayDunya (agrégateur MTN + Moov)
Images     : Cloudinary ou AWS S3 + CDN
Cache      : Redis (stats temps réel, rate limiting)
Emails     : Resend
```

### Architecture multi-tenant
- Isolation par colonne (`organizerId` sur chaque table) pour la v1
- Migration vers schémas PostgreSQL séparés si la plateforme scale

### Sécurité
- HTTPS obligatoire
- Passwords : bcrypt (salt factor ≥ 12)
- JWT : access token 15min, refresh token 7j
- Rate limiting sur toutes les routes publiques (votes, auth)
- Validation stricte côté serveur sur tous les inputs

---

## 7. STRUCTURE DU PROJET

```
crownd/
├── CLAUDE.md                    ← CE FICHIER
├── app/
│   ├── routes/
│   │   ├── __root.tsx
│   │   ├── index.tsx            ← Landing page publique
│   │   ├── (auth)/
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   ├── (organizer)/         ← Dashboard organisateur
│   │   │   ├── dashboard/
│   │   │   │   └── index.tsx
│   │   │   ├── events/
│   │   │   │   ├── index.tsx
│   │   │   │   ├── new.tsx      ← Wizard création
│   │   │   │   └── $eventId/
│   │   │   │       ├── index.tsx
│   │   │   │       ├── categories.tsx
│   │   │   │       ├── nominees.tsx
│   │   │   │       └── settings.tsx
│   │   │   ├── credits.tsx
│   │   │   └── revenue.tsx
│   │   ├── (admin)/             ← Super Admin Smarttco
│   │   │   ├── dashboard/
│   │   │   │   └── index.tsx
│   │   │   ├── organizers/
│   │   │   │   ├── index.tsx
│   │   │   │   └── $organizerId.tsx
│   │   │   ├── events/
│   │   │   │   └── index.tsx
│   │   │   ├── credits/
│   │   │   │   └── index.tsx
│   │   │   └── settings/
│   │   │       └── index.tsx
│   │   └── (public)/            ← Interface votant
│   │       └── $eventSlug/
│   │           ├── index.tsx    ← Page événement
│   │           ├── $categoryId.tsx  ← Nominés
│   │           └── confirm.tsx  ← Confirmation vote
│   ├── components/
│   │   ├── ui/                  ← Composants de base réutilisables
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Toggle.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Input.tsx
│   │   ├── layout/
│   │   │   ├── OrganizerSidebar.tsx
│   │   │   ├── AdminSidebar.tsx
│   │   │   └── PublicNav.tsx
│   │   ├── dashboard/           ← Composants dashboard organisateur
│   │   ├── admin/               ← Composants super admin
│   │   ├── vote/                ← Composants interface votant
│   │   │   ├── EventHero.tsx
│   │   │   ├── CategoryList.tsx
│   │   │   ├── NomineeGrid.tsx
│   │   │   └── VotePackModal.tsx
│   │   └── wizard/              ← Wizard création événement
│   ├── lib/
│   │   ├── db/
│   │   │   ├── schema.ts        ← Schéma Drizzle
│   │   │   └── index.ts
│   │   ├── auth.ts              ← Config Mieux Auth
│   │   ├── payments.ts          ← Fedapay/PayDunya
│   │   └── utils.ts
│   └── styles/
│       └── globals.css
├── drizzle/
│   └── migrations/
└── public/
```

---

## 8. SCHÉMA BASE DE DONNÉES (Drizzle)

```typescript
// Tables principales

// users — organisateurs et super admins
users {
  id, email, passwordHash, name, role: 'organizer' | 'admin',
  creditBalance, isActive, createdAt, updatedAt
}

// events
events {
  id, organizerId, name, description, slug,
  logoUrl, bannerUrl, customColors,
  votingOpenAt, votingCloseAt, ceremonyAt,
  status: 'draft' | 'active' | 'closed',
  allowPublicResults, requireAccount,
  juryEnabled, juryWeight,
  creditsCost, createdAt, updatedAt
}

// categories
categories {
  id, eventId, name, description, emoji,
  isActive, order, voteType: 'free' | 'paid',
  pricePerVote, createdAt
}

// nominees
nominees {
  id, categoryId, eventId, name, bio, photoUrl,
  isActive, createdAt
}

// votes
votes {
  id, nomineeId, categoryId, eventId,
  voterEmail, voterPhone, voteCount,
  isPaid, transactionId,
  ipAddress, userAgent, createdAt
}

// transactions (packs de votes achetés par votants)
vote_transactions {
  id, eventId, nomineeId, categoryId,
  voterEmail, voteCount, unitPrice,
  totalAmount, crowndCommission, netAmount,
  paymentMethod: 'mtn' | 'moov',
  paymentStatus: 'pending' | 'confirmed' | 'failed',
  paymentRef, createdAt
}

// credit_transactions (achats crédits par organisateurs)
credit_transactions {
  id, organizerId, amount, creditCount,
  type: 'purchase' | 'deduction' | 'manual',
  description, paymentRef, createdAt
}

// jury_members
jury_members {
  id, eventId, email, token, hasVoted, createdAt
}
```

---

## 9. DESIGN SYSTEM

### 9.1 Couleurs

```css
/* Thème sombre (défaut) */
--black: #0A0A0A;
--charcoal: #141414;
--grey-dark: #1E1E1E;
--grey-mid: #2E2E2E;
--grey-muted: #6B6B6B;
--grey-light: #A8A8A8;
--white: #FAFAFA;
--blue: #1A6BFF;          /* Accent principal — actions, liens, sélections */
--blue-light: #4D8FFF;
--blue-dark: #0047CC;
--blue-dim: rgba(26,107,255,0.12);
--green: #22C55E;         /* Succès, revenus positifs */
--amber: #F59E0B;         /* Alertes, délais */
--red: #EF4444;           /* Erreurs, suspensions, déductions */
--purple: #A855F7;        /* Exclusif Super Admin Smarttco */

/* Thème clair (miroir) */
--l-bg: #F4F4F2;
--l-surface: #FFFFFF;
--l-surface2: #F8F8F6;
--l-border: rgba(0,0,0,0.07);
--l-text: #0A0A0A;
--l-text2: #555;
--l-text3: #999;
```

### 9.2 Typographie

```css
/* Display — titres, logo, noms d'événements */
font-family: 'Cormorant Garamond', serif;
/* Graisses : 300 (regular), 600 italic (accent) */

/* Interface — tout le reste */
font-family: 'Syne', sans-serif;
/* Graisses : 400, 500, 600, 700, 800 */
```

**Import Google Fonts :**
```html
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,600;1,300;1,600&family=Syne:wght@400;500;600;700;800&display=swap" rel="stylesheet">
```

### 9.3 Logo / Wordmark

```tsx
// Toujours écrire le logo comme suit :
<span className="font-['Cormorant_Garamond'] font-light tracking-tight">
  Crow<em className="not-italic font-semibold text-blue">nd</em>
</span>
```

### 9.4 Conventions UI

**Boutons :**
- Primaire : `bg-blue text-white` → actions principales (voter, créer)
- Secondaire : `border border-grey text-white bg-transparent` → actions secondaires
- Ghost : `border border-grey/30 text-grey` → actions tertiaires
- Border-radius : `rounded-sm` (2px) — style épuré, pas arrondi

**Cards / Panels :**
- Dark : `bg-[#141414] border border-[#1E1E1E]`
- Light : `bg-white border border-black/7 shadow-sm`
- Border-radius : `rounded-lg` (10-12px)

**Badges de statut :**
```tsx
// Live
<span className="bg-green/10 text-green border border-green/20 ...">● Live</span>
// Brouillon
<span className="bg-white/5 text-grey ...">● Brouillon</span>
// Suspendu
<span className="bg-red/10 text-red ...">● Suspendu</span>
// Super Admin uniquement
<span className="bg-purple/10 text-purple border border-purple/25 ...">Super Admin</span>
```

**Spacing système :**
- Base unit : 4px
- Entre sections : 24px / 32px
- Padding cards : 20px / 24px
- Gap grilles : 12px / 16px

### 9.5 Layout Dashboard

```
┌─────────────────────────────────────────────────┐
│  Sidebar (220px fixe)  │  Topbar                │
│  ─────────────────────  │  ─────────────────────  │
│  Logo Crownd           │  Titre page + sous-titre│
│  Navigation            │  Actions droite         │
│  ─────────────────────  │  ─────────────────────  │
│  [nav items]           │                         │
│                        │  Content area           │
│  [spacer]              │  (scroll vertical)      │
│                        │                         │
│  User info             │                         │
└─────────────────────────────────────────────────┘
```

**Responsive :**
- `< 768px` : sidebar remplacée par bottom navigation bar (4 icônes)
- `768px–1024px` : sidebar réduite (icônes seulement, 60px)
- `> 1024px` : sidebar complète (220px)

### 9.6 Interface Votant (Mobile-first)

Structure des 4 écrans :
1. **Page événement** : `EventHero` + stats strip + liste catégories + bottom bar CTA
2. **Nominés** : back nav + header catégorie + grille 2×2 + bouton vote fixe en bas
3. **Modal pack** : bottom sheet par-dessus l'écran nominés → sélecteur pack → calcul → paiement
4. **Confirmation** : icône + récap + actions suivantes

---

## 10. CONVENTIONS DE CODE

### Nommage
```
Components   : PascalCase         → VotePackModal.tsx
Hooks        : camelCase + use    → useEventVotes.ts
Utilities    : camelCase          → formatFCFA.ts
Routes       : kebab-case         → event-slug
DB tables    : snake_case         → vote_transactions
```

### Structure d'un composant
```tsx
// 1. Imports (React, libs, composants, types, utils)
// 2. Types / interfaces locales
// 3. Composant (props typées)
// 4. Logique (hooks, state, handlers)
// 5. Return JSX
// 6. Export default
```

### Gestion des erreurs
- Toujours utiliser des types `Result<T, E>` pour les opérations critiques (paiements, votes)
- Les erreurs de paiement doivent être loguées ET affichées clairement à l'utilisateur
- Ne jamais exposer des détails d'erreur techniques à l'interface publique

### Formatage monétaire
```typescript
// Toujours utiliser cette fonction pour les montants FCFA
export const formatFCFA = (amount: number): string =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA'
// Ex : 1000 → "1 000 FCFA"
```

### Variables d'environnement requises
```env
DATABASE_URL=
REDIS_URL=
FEDAPAY_API_KEY=
FEDAPAY_SECRET=
CLOUDINARY_URL=
RESEND_API_KEY=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
```

---

## 11. PRIORITÉS DE DÉVELOPPEMENT (MVP Phase 1)

Ordre strict d'implémentation :

1. **Auth** — Inscription / Connexion organisateur + session Super Admin
2. **Schéma DB** — Toutes les tables Drizzle + migrations
3. **Wizard création événement** — Les 5 étapes + déduction crédits
4. **Interface votant** — Les 4 écrans + votes gratuits d'abord
5. **Paiement Mobile Money** — Intégration Fedapay + votes payants
6. **Dashboard organisateur** — KPIs + classement temps réel + gestion catégories
7. **Super Admin** — Gestion organisateurs + vue globale + transactions crédits

Ne pas commencer les fonctionnalités Phase 2 (export CSV, notifications SMS, jury, pages custom) avant que le MVP soit fonctionnel et testé.

---

## 12. POINTS D'ATTENTION CRITIQUES

### Paiements
- **Ne jamais** enregistrer les votes avant confirmation du paiement
- Utiliser des webhooks Fedapay/PayDunya pour confirmer les transactions
- Toujours afficher le montant exact avant que l'utilisateur confirme

### Anti-fraude
- Rate limiting obligatoire sur `/vote` et `/auth` dès le début
- Logguer IP + user agent sur chaque vote
- Ne pas bloquer silencieusement — informer l'utilisateur clairement

### Multi-tenant
- Chaque requête organisateur **doit** filtrer par `organizerId` extrait du JWT
- Ne jamais faire confiance à un `organizerId` venant du body de la requête
- Valider que l'événement appartient bien à l'organisateur connecté avant toute action

### Performance
- Les stats en temps réel (votes dashboard) doivent passer par Redis, pas par des requêtes SQL répétées
- Les pages votant publiques doivent être SSR pour le SEO et la performance mobile

---

## 13. CE QUE CROWND N'EST PAS

- ❌ Pas une billetterie (pas de vente de places pour la cérémonie)
- ❌ Pas un réseau social
- ❌ Pas un outil générique de sondage
- ❌ Pas limité au Bénin (expansion prévue Phase 3)

---

*Dernière mise à jour : Février 2026 — Smarttco / Crownd v1*
